/** App API v1 queries (routes under app/api/app/v1). Reuses the site's queries so app and pages agree. */
import type { EventType, Prisma } from "@prisma/client";
import { availableWhere, getCards, getCardsByIds, getServices, langWhere } from "../catalog";
import { db } from "../db";
import { dubLangOf, paths, type Edition } from "../editions";
import { imageUrl } from "../images";
import { langName } from "../lang";
import { answerSentence } from "../mcp/answer";
import { getHomeData } from "../queries/home";
import { getSimilar, getTitlePage } from "../queries/title";
import { searchAll } from "../search";
import { computeShortAnswer } from "../short-answer";
import { DEMO_DATA, siteUrl } from "../site";
import { US_EDITION } from "../us/edition";
import { cardOut, editionInfo, eventOut, offerOut, rankForTonight, seasonsOut, serviceOut } from "./serialize";
import type { AppBrowse, AppBrowseFilters, AppChange, AppChangeKind, AppChanges, AppHome, AppList, AppSearch, AppTitle, OfferType } from "./types";

const DAY = 86_400_000;

export async function getAppHome(e: Edition, services: string[]): Promise<AppHome> {
  const [home, yoursRaw] = await Promise.all([
    getHomeData(e),
    services.length ? getCards(e, { OR: services.map((s) => availableWhere(e, s)) }, { take: 40 }) : Promise.resolve([]),
  ]);
  const leavingCards = new Map((await getCardsByIds(e, home.leavingList.map((l) => l.titleId))).map((c) => [c.id, c]));
  return {
    edition: editionInfo(e),
    sample: DEMO_DATA,
    hero: home.spotlight.map((s) => {
      const svc = s.best ? s.card.services.find((x) => x.slug === s.best!.serviceSlug) : undefined;
      return {
        card: cardOut(s.card),
        overview: s.overview,
        runtimeMin: s.runtimeMin,
        best: s.best
          ? { service: svc ? serviceOut(svc) : { slug: s.best.serviceSlug, name: s.best.service, logo: null }, type: s.best.type as OfferType, url: s.best.url, audio: s.best.audio, subtitle: s.best.subtitle }
          : null,
      };
    }),
    live: home.live.map((l) => ({ titleId: l.titleId, type: l.titleType, slug: l.slug, name: l.name, kind: l.type, service: l.service, at: l.occurredAt.toISOString() })),
    yours: rankForTonight(yoursRaw).map(cardOut),
    trending: home.trending.all.map(cardOut),
    justDubbed: home.justDubbed.map(cardOut),
    newThisWeek: home.newThisWeek.map(cardOut),
    leaving: home.leavingList.flatMap((l) => {
      const c = leavingCards.get(l.titleId);
      return c ? [{ card: cardOut(c), service: l.service, leavingAt: l.leavingAt.toISOString() }] : [];
    }),
  };
}

export async function getAppTitle(e: Edition, type: "movie" | "tv", slug: string): Promise<AppTitle | null> {
  const d = await getTitlePage(e, type, slug);
  if (!d) return null;
  // US: a title never checked there has no answer at all (same rule as the site's getUsTitlePage).
  if (e === US_EDITION && d.offers.length === 0 && d.events.length === 0) return null;
  const t = d.title;
  const lang = dubLangOf(e);
  const similar = await getSimilar(e, { id: t.id, genres: t.genres, type: t.type, isKids: t.isKids });
  const offers = d.offers.map(offerOut);
  // The answer is about the edition's audio language (TR: Turkish, US: Spanish), not the page language:
  // d.shortAnswer reads contentLang, which is English on the US edition.
  const sa = computeShortAnswer(
    d.offers.map((o) => ({
      serviceSlug: o.service.slug,
      serviceName: o.service.name,
      type: o.type,
      price: o.price ?? o.planPrice,
      currency: o.currency,
      url: o.url,
      audio: o.audio[lang] ?? "unknown",
      subtitle: o.subtitle[lang] ?? "unknown",
    })),
  );
  const best = sa.kind === "none" ? null : (offers.find((o) => o.url === sa.offer.url && o.service.slug === sa.offer.serviceSlug) ?? null);
  const trailer = [...t.videos].sort((a, b) => Number(b.lang === e.contentLang) - Number(a.lang === e.contentLang)).find((v) => v.kind === "trailer" || v.kind === "teaser");
  const web = new URL(paths.title(e, t.type, d.local.slug), siteUrl());
  web.searchParams.set("utm_source", "app");
  return {
    edition: editionInfo(e),
    sample: DEMO_DATA,
    id: t.id,
    type: t.type,
    slug: d.local.slug,
    name: d.local.name,
    originalName: d.en && d.en.name !== d.local.name ? d.en.name : null,
    year: t.year,
    runtimeMin: t.runtimeMin,
    ageRating: t.ageRating,
    score: t.tmdbScore ? Number(t.tmdbScore) : null,
    genres: t.genres,
    overview: d.local.overview,
    poster: imageUrl(t.posterPath, "w500"),
    backdrop: imageUrl(t.backdropPath, "w1280"),
    answer: { kind: sa.kind, text: answerSentence(d.local.name, sa, langName(lang), e.countryName), best },
    offers,
    notOn: d.notOn.map((s) => ({ slug: s.slug, name: s.name })),
    checkedAt: d.checkedAt?.toISOString() ?? null,
    events: d.events.slice(0, 20).map(eventOut),
    cast: t.credits.slice(0, 10).map((c) => ({ name: c.person.name, role: c.character ?? c.job })),
    trailer: trailer ? { youtubeKey: trailer.key, name: trailer.name } : null,
    similar: similar.map(cardOut),
    seasons: t.type === "tv" ? seasonsOut(t.seasons, lang, t.posterPath) : [],
    webUrl: web.toString(),
  };
}

export async function searchApp(e: Edition, q: string): Promise<AppSearch> {
  if (!q.trim()) return { q: "", suggestion: null, titles: [] };
  const r = await searchAll(e, q, { limit: 20, groupLimit: 0, requireOffer: e === US_EDITION });
  return { q: r.query, suggestion: r.suggestion, titles: r.titles.map(cardOut) };
}

const NEW_TYPES: EventType[] = ["added", "audio_added", "subtitle_added"];

export async function getAppChanges(e: Edition, kind: "new" | "leaving"): Promise<AppChanges> {
  const now = new Date();
  const lang = dubLangOf(e);
  if (kind === "leaving") {
    const rows = await db.offer.findMany({
      where: { countryCode: e.country, isActive: true, seasonId: null, leavingAt: { gte: now } },
      orderBy: { leavingAt: "asc" },
      include: { service: true },
      take: 60,
    });
    const seen = new Set<string>();
    const pick = rows.filter((o) => (seen.has(`${o.titleId}:${o.serviceId}`) ? false : (seen.add(`${o.titleId}:${o.serviceId}`), true))).slice(0, 40);
    const cards = new Map((await getCardsByIds(e, [...new Set(pick.map((o) => o.titleId))])).map((c) => [c.id, c]));
    return {
      edition: editionInfo(e),
      sample: DEMO_DATA,
      items: pick.flatMap((o) => {
        const c = cards.get(o.titleId);
        if (!c) return [];
        const change: AppChange = { titleId: c.id, type: c.type, slug: c.slug, name: c.name, kind: "leaving_announced", service: o.service.name, at: o.checkedAt.toISOString() };
        return [{ ...change, card: cardOut(c), leavingAt: o.leavingAt!.toISOString() }];
      }),
    };
  }
  const rows = await db.availabilityEvent.findMany({
    where: { countryCode: e.country, type: { in: NEW_TYPES }, occurredAt: { gte: new Date(now.getTime() - 30 * DAY), lte: now } },
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
    include: { service: { select: { name: true } } },
    take: 200,
  });
  const seen = new Set<string>();
  const pick = rows
    .filter((ev) => ev.type === "added" || (ev.after as { lang?: string } | null)?.lang === lang)
    .filter((ev) => (seen.has(`${ev.titleId}:${ev.type}`) ? false : (seen.add(`${ev.titleId}:${ev.type}`), true)))
    .slice(0, 40);
  const cards = new Map((await getCardsByIds(e, [...new Set(pick.map((ev) => ev.titleId))])).map((c) => [c.id, c]));
  return {
    edition: editionInfo(e),
    sample: DEMO_DATA,
    items: pick.flatMap((ev) => {
      const c = cards.get(ev.titleId);
      if (!c) return [];
      return [{ titleId: c.id, type: c.type, slug: c.slug, name: c.name, kind: ev.type as AppChangeKind, service: ev.service.name, at: ev.occurredAt.toISOString(), card: cardOut(c), leavingAt: null }];
    }),
  };
}

export const LIST_MAX_IDS = 100;

export async function getAppList(e: Edition, ids: number[]): Promise<AppList> {
  const cards = await getCardsByIds(e, ids);
  const known = new Map(cards.map((c) => [c.id, c]));
  const rows = cards.length
    ? await db.availabilityEvent.findMany({
        where: { titleId: { in: [...known.keys()] }, countryCode: e.country, occurredAt: { gte: new Date(Date.now() - 30 * DAY), lte: new Date() } },
        orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
        include: { service: { select: { name: true } } },
        take: 40,
      })
    : [];
  const lang = dubLangOf(e);
  return {
    edition: editionInfo(e),
    sample: DEMO_DATA,
    titles: cards.map(cardOut),
    events: rows.flatMap((ev) => {
      const c = known.get(ev.titleId);
      // Language events matter only for the edition's language (a French dub is not news in TR).
      const evLang = (ev.after as { lang?: string } | null)?.lang;
      if (!c || ((ev.type === "audio_added" || ev.type === "subtitle_added") && evLang !== lang)) return [];
      if (!["added", "audio_added", "subtitle_added", "leaving_announced", "removed"].includes(ev.type)) return [];
      return [{ titleId: c.id, type: c.type, slug: c.slug, name: c.name, kind: ev.type as AppChangeKind, service: ev.service.name, at: ev.occurredAt.toISOString() }];
    }),
  };
}

export const BROWSE_PAGE_SIZE = 30;

export async function getAppBrowse(e: Edition, f: AppBrowseFilters, page: number): Promise<AppBrowse> {
  const and: Prisma.TitleWhereInput[] = [availableWhere(e, f.service ?? undefined)];
  if (f.type) and.push({ type: f.type });
  if (f.dub) and.push(langWhere(e, "audio"));
  if (f.sub) and.push(langWhere(e, "subtitle"));
  if (f.free) and.push({ offers: { some: { countryCode: e.country, isActive: true, seasonId: null, type: { in: ["free", "ads"] } } } });
  const [cards, services] = await Promise.all([
    getCards(e, { AND: and }, { take: BROWSE_PAGE_SIZE + 1, skip: (page - 1) * BROWSE_PAGE_SIZE }),
    getServices(e),
  ]);
  const withTitles = await Promise.all(services.map(async (s) => ((await db.title.findFirst({ where: availableWhere(e, s.slug), select: { id: true } })) ? s : null)));
  return {
    edition: editionInfo(e),
    sample: DEMO_DATA,
    filters: f,
    services: withTitles.filter((s): s is NonNullable<typeof s> => s !== null).map((s) => serviceOut(s)),
    titles: cards.slice(0, BROWSE_PAGE_SIZE).map(cardOut),
    page,
    hasMore: cards.length > BROWSE_PAGE_SIZE,
  };
}
