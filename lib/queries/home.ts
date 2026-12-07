import type { EventType } from "@prisma/client";
import { availableWhere, cardInclude, getCards, getCardsByIds, getPublishedLists, langWhere, toCard, type TitleCard } from "../catalog";
import { db } from "../db";
import { dubLangOf, type Edition } from "../editions";
import { computeShortAnswer, type AnswerOffer } from "../short-answer";
import { getReleaseTracker } from "./value-pages";

const DAY = 86_400_000;

/** Event types shown in the "Live changes" feed. Price/quality edits are noise on the home page. */
const LIVE_TYPES: EventType[] = ["added", "audio_added", "subtitle_added", "leaving_announced", "removed"];

export type LiveChange = {
  id: number;
  titleId: number;
  type: "added" | "audio_added" | "subtitle_added" | "leaving_announced" | "removed";
  name: string;
  slug: string;
  titleType: "movie" | "tv";
  service: string;
  occurredAt: Date;
};

export type SpotlightItem = {
  card: TitleCard;
  overview: string | null;
  runtimeMin: number | null;
  /** Cheapest streaming offer (deterministic short answer), null when only rent/buy or none. */
  best: { service: string; serviceSlug: string; url: string; type: string; audio: boolean; subtitle: boolean } | null;
};

export async function getHomeData(e: Edition) {
  const now = new Date();
  const since = new Date(now.getTime() - 14 * DAY);
  const available = availableWhere(e);

  const [topMovies, topSeries, dubTrending, dubMovies, dubSeries, dubEvents, newEvents, leavingOffers, anime, kids, lists, videoRows, liveRows] = await Promise.all([
    getCards(e, { ...available, type: "movie" }, { take: 10 }),
    getCards(e, { ...available, type: "tv" }, { take: 10 }),
    getCards(e, langWhere(e, "audio"), { take: 7 }),
    getCards(e, { ...langWhere(e, "audio"), type: "movie" }, { take: 7 }),
    getCards(e, { ...langWhere(e, "audio"), type: "tv" }, { take: 7 }),
    db.availabilityEvent.findMany({
      where: { countryCode: e.country, type: "audio_added", occurredAt: { gte: since } },
      orderBy: { occurredAt: "desc" },
      select: { titleId: true, after: true },
      take: 60,
    }),
    db.availabilityEvent.findMany({
      where: { countryCode: e.country, type: "added", occurredAt: { gte: since } },
      orderBy: { occurredAt: "desc" },
      select: { titleId: true },
      take: 30,
    }),
    db.offer.findMany({
      where: { countryCode: e.country, isActive: true, seasonId: null, leavingAt: { gte: now } },
      orderBy: { leavingAt: "asc" },
      include: { service: true, title: { include: { localizations: { where: { lang: e.contentLang } } } } },
      take: 12,
    }),
    getCards(e, { ...available, isAnimation: true, originalLang: { in: ["ja", "ko", "zh"] } }, { take: 10 }),
    getCards(e, { ...available, isKids: true }, { take: 10 }),
    getPublishedLists(e, 4),
    db.video.findMany({
      where: { site: "youtube", isOfficial: true, episodeId: null, kind: { in: ["trailer", "teaser"] }, title: { localizations: { some: { lang: e.contentLang } }, ...available } },
      orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
      select: { id: true, name: true, lang: true, titleId: true, title: { select: { type: true, backdropPath: true, posterPath: true, localizations: { where: { lang: e.contentLang }, select: { name: true, slug: true } } } } },
      take: 40,
    }),
    db.availabilityEvent.findMany({
      where: { countryCode: e.country, type: { in: LIVE_TYPES }, occurredAt: { gte: new Date(now.getTime() - 30 * DAY), lte: now } },
      orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
      include: { service: { select: { name: true } }, title: { select: { type: true, localizations: { where: { lang: e.contentLang }, select: { name: true, slug: true } } } } },
      take: 40,
    }),
  ]);

  // Hero: popular available titles that have wide key art, with their deterministic short answer.
  const spotlightRows = await db.title.findMany({
    where: { localizations: { some: { lang: e.contentLang } }, backdropPath: { not: null }, ...available },
    include: cardInclude(e),
    orderBy: [{ popularity: "desc" }, { id: "asc" }],
    take: 6,
  });
  // Same ranking as the title page's short answer: a subscription is ranked by the service's plan price.
  const plans = new Map(
    (await db.serviceCountry.findMany({ where: { countryCode: e.country }, select: { serviceId: true, priceFrom: true } })).map((r) => [r.serviceId, r.priceFrom ? Number(r.priceFrom) : null]),
  );
  const spotlight: SpotlightItem[] = spotlightRows.flatMap((row) => {
    const card = toCard(row);
    if (!card) return [];
    const offers: AnswerOffer[] = row.offers.map((o) => ({
      serviceSlug: o.service.slug,
      serviceName: o.service.name,
      type: o.type,
      price: o.price ? Number(o.price) : (plans.get(o.serviceId) ?? null),
      currency: o.currency,
      url: o.url,
      audio: o.languages.find((l) => l.kind === "audio")?.status ?? "unknown",
      subtitle: o.languages.find((l) => l.kind === "subtitle")?.status ?? "unknown",
    }));
    const answer = computeShortAnswer(offers);
    const best =
      answer.kind === "none" || answer.kind === "rent_only"
        ? null
        : {
            service: answer.offer.serviceName,
            serviceSlug: answer.offer.serviceSlug,
            url: answer.offer.url,
            type: answer.offer.type,
            audio: answer.offer.audio === "confirmed_yes",
            subtitle: answer.offer.subtitle === "confirmed_yes",
          };
    return [{ card, overview: row.localizations[0]?.overview ?? null, runtimeMin: row.runtimeMin, best }];
  });

  const uniq = (ids: number[]) => [...new Set(ids)];
  const [justDubbed, newThisWeek, releases] = await Promise.all([
    // Edition-language dubs only (JSON `after.lang`; filtered here — SQLite has no JSON path filter in Prisma).
    getCardsByIds(e, uniq(dubEvents.filter((d) => (d.after as { lang?: string } | null)?.lang === dubLangOf(e)).map((d) => d.titleId)).slice(0, 16)),
    getCardsByIds(e, uniq(newEvents.map((d) => d.titleId)).slice(0, 16)),
    getReleaseTracker(e, { now }),
  ]);

  // Live feed: one line per title × type, edition-language audio/subtitle only.
  const liveSeen = new Set<string>();
  const live: LiveChange[] = [];
  for (const ev of liveRows) {
    const loc = ev.title.localizations[0];
    if (!loc) continue;
    if ((ev.type === "audio_added" || ev.type === "subtitle_added") && (ev.after as { lang?: string } | null)?.lang !== dubLangOf(e)) continue;
    const key = `${ev.titleId}:${ev.type}`;
    if (liveSeen.has(key)) continue;
    liveSeen.add(key);
    live.push({
      id: ev.id,
      titleId: ev.titleId,
      type: ev.type as LiveChange["type"],
      name: loc.name,
      slug: loc.slug,
      titleType: ev.title.type,
      service: ev.service.name,
      occurredAt: ev.occurredAt,
    });
    if (live.length === 6) break;
  }

  // Soonest-leaving titles, one entry per title (a title can leave several services).
  const seen = new Set<number>();
  const leavingList = leavingOffers
    .flatMap((o) => {
      const loc = o.title.localizations[0];
      if (!o.leavingAt || !loc || seen.has(o.title.id)) return [];
      seen.add(o.title.id);
      return [
        {
          titleId: o.title.id,
          type: o.title.type,
          slug: loc.slug,
          name: loc.name,
          posterPath: o.title.posterPath,
          year: o.title.year,
          service: o.service.name,
          leavingAt: o.leavingAt,
        },
      ];
    })
    .slice(0, 5);

  // Newest official trailer per title, edition language first when a title has several.
  const trailerSeen = new Set<number>();
  const trailers = [...videoRows]
    .sort((a, b) => Number(b.lang === e.contentLang) - Number(a.lang === e.contentLang))
    .filter((v) => (trailerSeen.has(v.titleId) ? false : (trailerSeen.add(v.titleId), true)))
    .sort((a, b) => videoRows.indexOf(a) - videoRows.indexOf(b))
    .flatMap((v) => {
      const loc = v.title.localizations[0];
      return loc ? [{ id: v.id, name: v.name, lang: v.lang, titleType: v.title.type, slug: loc.slug, titleName: loc.name, backdropPath: v.title.backdropPath, posterPath: v.title.posterPath }] : [];
    })
    .slice(0, 4);

  const coming = releases.months.flatMap((m) => m.titles).slice(0, 5);

  // Tile art only (never counts — CLAUDE.md "No counts in the UI").
  const art = {
    movies: topMovies.slice(3, 5),
    series: topSeries.slice(3, 5),
    dub: dubTrending.slice(2, 4),
    anime: anime.slice(0, 2),
    kids: kids.slice(0, 2),
  };

  return {
    spotlight,
    topMovies,
    topSeries,
    trending: { all: dubTrending, movies: dubMovies, series: dubSeries },
    justDubbed,
    newThisWeek,
    leavingList,
    live,
    anime,
    kids,
    lists,
    coming,
    trailers,
    art,
  };
}

/** Three popular posters per service for the platform cards. */
export async function getServiceShelves(e: Edition, slugs: string[]): Promise<Record<string, TitleCard[]>> {
  const rows = await Promise.all(slugs.map((s) => getCards(e, availableWhere(e, s), { take: 3 })));
  return Object.fromEntries(slugs.map((s, i) => [s, rows[i] ?? []]));
}
