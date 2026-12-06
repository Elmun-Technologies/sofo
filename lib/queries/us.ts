/**
 * US edition v0 queries (lib/us/edition.ts): title pages, the Spanish-audio hub, the /us home and the
 * sitemap inventory. Everything reads offers with countryCode "US" only, so TR data never leaks in.
 */
import type { Prisma } from "@prisma/client";
import { cache } from "react";
import { getCards, getCardsByIds, langWhere, type TitleCard } from "../catalog";
import { db } from "../db";
import { MAX_CHECK_AGE_DAYS, qualityGate } from "../quality-gate";
import { computeShortAnswer, type AnswerOffer } from "../short-answer";
import { US_REGION } from "../ingest/regions";
import { US_DUB_LANG, US_EDITION, usPaths } from "../us/edition";
import { getPdHub } from "./public-domain";
import { getTitlePage } from "./title";

const US = US_EDITION.country;
const DAY = 86_400_000;
const activeUs = { countryCode: US, isActive: true, seasonId: null } as const;
const spanishAudio = { languages: { some: { lang: US_DUB_LANG, kind: "audio", status: "confirmed_yes" } } } as const;
/** Free to watch: no subscription, no payment (free, or free with ads — Tubi, Pluto TV, The Roku Channel …). */
const freeOffer = { type: { in: ["free", "ads"] } } as const satisfies Prisma.OfferWhereInput;

/**
 * A US title page exists once Sofo has checked the title in the US (an active offer, or a removal event).
 * A title never checked there has no page: no answer is better than a wrong "not available".
 */
export const getUsTitlePage = cache(async (type: "movie" | "tv", slug: string) => {
  const data = await getTitlePage(US_EDITION, type, slug);
  if (!data || (data.offers.length === 0 && data.events.length === 0)) return null;
  const spanishOffers: AnswerOffer[] = data.offers.map((o) => ({
    serviceSlug: o.service.slug,
    serviceName: o.service.name,
    type: o.type,
    price: o.price ?? o.planPrice,
    currency: o.currency,
    url: o.url,
    audio: o.audio[US_DUB_LANG] ?? "unknown",
    subtitle: o.subtitle[US_DUB_LANG] ?? "unknown",
  }));
  return { ...data, spanishAnswer: computeShortAnswer(spanishOffers) };
});

export type UsTitlePageData = NonNullable<Awaited<ReturnType<typeof getUsTitlePage>>>;

// ───────────────────────── Spanish-audio hub ─────────────────────────

export const SPANISH_PAGE_SIZE = 42;

export type SpanishHubFilter = { type?: "movie" | "tv"; service?: string; page: number };

/** Titles with Spanish audio confirmed on an active US offer (optionally one service / one type). */
export async function getSpanishHub(f: SpanishHubFilter) {
  const offerWhere: Prisma.OfferWhereInput = { ...activeUs, ...spanishAudio, ...(f.service ? { service: { slug: f.service } } : {}) };
  const where: Prisma.TitleWhereInput = { ...(f.type ? { type: f.type } : {}), offers: { some: offerWhere } };
  const [cards, services, checked] = await Promise.all([
    getCards(US_EDITION, where, { take: SPANISH_PAGE_SIZE + 1, skip: (f.page - 1) * SPANISH_PAGE_SIZE }),
    db.service.findMany({ where: { offers: { some: { ...activeUs, ...spanishAudio } } }, select: { slug: true, name: true, logoPath: true } }),
    db.offer.aggregate({ _max: { checkedAt: true }, where: { ...activeUs, ...spanishAudio } }),
  ]);
  const order = (slug: string) => US_REGION.services.indexOf(slug);
  return {
    cards: cards.slice(0, SPANISH_PAGE_SIZE),
    hasMore: cards.length > SPANISH_PAGE_SIZE,
    services: services.sort((a, b) => order(a.slug) - order(b.slug)),
    lastChecked: checked._max.checkedAt,
  };
}

// ───────────────────────── Turkish series hub (TR ↔ US bridge) ─────────────────────────

/** Turkish originals (TMDB original language) on US services — growth strategy §2.3. */
export const TURKISH_ORIGINAL = "tr";

/** Language filters of the Turkish-series hub: each one is a language the service confirms. */
export const TURKISH_LANGUAGES = {
  "spanish-audio": { lang: "es", kind: "audio", label: "Spanish audio" },
  "english-audio": { lang: "en", kind: "audio", label: "English audio" },
  "english-subtitles": { lang: "en", kind: "subtitle", label: "English subtitles" },
  "spanish-subtitles": { lang: "es", kind: "subtitle", label: "Spanish subtitles" },
} as const;
export type TurkishLanguage = keyof typeof TURKISH_LANGUAGES;

export type TurkishHubFilter = { type: "movie" | "tv"; language?: TurkishLanguage; page: number };

/** Title condition of the hub's default view (Turkish series on an active US offer) — also the index rule. */
export const turkishSeriesWhere = { originalLang: TURKISH_ORIGINAL, type: "tv" } as const satisfies Prisma.TitleWhereInput;

export async function getTurkishHub(f: TurkishHubFilter) {
  const l = f.language ? TURKISH_LANGUAGES[f.language] : null;
  const confirmed = l ? { languages: { some: { lang: l.lang, kind: l.kind, status: "confirmed_yes" as const } } } : {};
  const where: Prisma.TitleWhereInput = { originalLang: TURKISH_ORIGINAL, type: f.type, offers: { some: { ...activeUs, ...confirmed } } };
  const [cards, checked] = await Promise.all([
    getCards(US_EDITION, where, { take: SPANISH_PAGE_SIZE + 1, skip: (f.page - 1) * SPANISH_PAGE_SIZE }),
    db.offer.aggregate({ _max: { checkedAt: true }, where: { ...activeUs, title: { originalLang: TURKISH_ORIGINAL } } }),
  ]);
  return { cards: cards.slice(0, SPANISH_PAGE_SIZE), hasMore: cards.length > SPANISH_PAGE_SIZE, lastChecked: checked._max.checkedAt };
}

// ───────────────────────── Free hub (FAST layer, strategy §2.2) ─────────────────────────

/** Title condition of the free hub: an active US offer that is free or free with ads — also its index rule. */
export const freeWhere = { offers: { some: { ...activeUs, ...freeOffer } } } as const satisfies Prisma.TitleWhereInput;

export type FreeHubFilter = { type?: "movie" | "tv"; service?: string; spanish: boolean; page: number };

/** Titles free to watch in the US (optionally one service / one type / Spanish audio on the free offer itself). */
export async function getFreeHub(f: FreeHubFilter) {
  const offerWhere: Prisma.OfferWhereInput = {
    ...activeUs,
    ...freeOffer,
    ...(f.service ? { service: { slug: f.service } } : {}),
    ...(f.spanish ? spanishAudio : {}),
  };
  const [cards, services, checked] = await Promise.all([
    getCards(US_EDITION, { ...(f.type ? { type: f.type } : {}), offers: { some: offerWhere } }, { take: SPANISH_PAGE_SIZE + 1, skip: (f.page - 1) * SPANISH_PAGE_SIZE }),
    db.service.findMany({ where: { offers: { some: { ...activeUs, ...freeOffer } } }, select: { slug: true, name: true } }),
    db.offer.aggregate({ _max: { checkedAt: true }, where: { ...activeUs, ...freeOffer } }),
  ]);
  const order = (slug: string) => US_REGION.services.indexOf(slug);
  const page = await freeServicesFirst(cards.slice(0, SPANISH_PAGE_SIZE), offerWhere);
  return {
    cards: page,
    hasMore: cards.length > SPANISH_PAGE_SIZE,
    services: services.sort((a, b) => order(a.slug) - order(b.slug)),
    lastChecked: checked._max.checkedAt,
  };
}

/** A card names its first service: on the free hub that must be the free one, not a subscription. */
async function freeServicesFirst(cards: TitleCard[], offerWhere: Prisma.OfferWhereInput): Promise<TitleCard[]> {
  if (!cards.length) return cards;
  const rows = await db.offer.findMany({ where: { ...offerWhere, titleId: { in: cards.map((c) => c.id) } }, select: { titleId: true, service: { select: { slug: true } } } });
  const free = new Map<number, Set<string>>();
  for (const r of rows) free.set(r.titleId, (free.get(r.titleId) ?? new Set()).add(r.service.slug));
  return cards.map((c) => {
    const f = free.get(c.id);
    return f ? { ...c, services: [...c.services.filter((s) => f.has(s.slug)), ...c.services.filter((s) => !f.has(s.slug))] } : c;
  });
}

// ───────────────────────── /us home ─────────────────────────

export async function getUsHome(now = new Date()) {
  const [spanish, turkish, free, added, pd] = await Promise.all([
    getCards(US_EDITION, langWhere(US_EDITION, "audio"), { take: 14 }),
    getCards(US_EDITION, { ...turkishSeriesWhere, offers: { some: activeUs } }, { take: 14 }),
    getCards(US_EDITION, freeWhere, { take: 14 }).then((cards) => freeServicesFirst(cards, { ...activeUs, ...freeOffer })),
    db.availabilityEvent.findMany({
      where: { countryCode: US, type: "added", occurredAt: { gte: new Date(now.getTime() - 14 * DAY), lte: now } },
      orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
      select: { titleId: true },
      take: 60,
    }),
    getPdHub(now),
  ]);
  const newIds = [...new Set(added.map((e) => e.titleId))].slice(0, 14);
  return {
    spanish,
    turkish,
    free,
    fresh: await getCardsByIds(US_EDITION, newIds),
    pd: pd.features.slice(0, 6),
    pdNext: pd.upcoming.slice(0, 6),
    pdNextDate: pd.nextDate,
  };
}

// ───────────────────────── index rule ─────────────────────────

/**
 * Whether any US title page passes the quality gate (optionally: one with Spanish audio). The same rule
 * as qualityGate, as one SQL count: /us and /us/spanish-audio are indexable only when they link at least
 * one indexable title page — the sitemap (getUsInventory) applies the same condition.
 */
export async function hasIndexableUsTitle(opts: { spanish?: boolean; where?: Prisma.TitleWhereInput } = {}, now = new Date()): Promise<boolean> {
  const en = US_EDITION.contentLang;
  const extra: Prisma.TitleWhereInput[] = [
    ...(opts.where ? [opts.where] : []),
    ...(opts.spanish ? [{ offers: { some: { ...activeUs, ...spanishAudio } } }] : []),
  ];
  const n = await db.title.count({
    where: {
      AND: extra,
      year: { not: null },
      OR: [{ posterPath: { not: null } }, { localizations: { some: { lang: en, posterPath: { not: null } } } }],
      localizations: { some: { lang: en, name: { not: "" }, AND: [{ overview: { not: null } }, { overview: { not: "" } }] } },
      offers: { some: { ...activeUs, checkedAt: { gte: new Date(now.getTime() - MAX_CHECK_AGE_DAYS * DAY) } } },
    },
  });
  return n > 0;
}

// ───────────────────────── sitemap ─────────────────────────

/** US title pages (quality gate), the Spanish-audio, Turkish-series and free hubs and the /us home. PD films come from getPdInventory. */
export async function getUsInventory(now = new Date()): Promise<{ path: string; index: boolean; lastModified?: Date }[]> {
  const titles = await db.title.findMany({
    where: { offers: { some: activeUs }, localizations: { some: { lang: US_EDITION.contentLang } } },
    select: {
      type: true,
      originalLang: true,
      year: true,
      posterPath: true,
      localizations: { where: { lang: US_EDITION.contentLang }, select: { name: true, overview: true, slug: true, posterPath: true } },
      offers: { where: activeUs, select: { checkedAt: true, type: true, languages: { where: spanishAudio.languages.some, select: { lang: true } } } },
    },
  });
  const pages = titles.flatMap((t) => {
    const loc = t.localizations[0];
    if (!loc) return [];
    const checked = t.offers.map((o) => o.checkedAt);
    const gate = qualityGate({ name: loc.name, overview: loc.overview, posterPath: loc.posterPath ?? t.posterPath, year: t.year, activeOfferCheckedAt: checked }, now);
    return [{ path: usPaths.title(t.type, loc.slug), index: gate.index, lastModified: new Date(Math.max(...checked.map((d) => d.getTime()))), spanish: t.offers.some((o) => o.languages.length > 0), free: t.offers.some((o) => o.type === "free" || o.type === "ads"), turkish: t.originalLang === turkishSeriesWhere.originalLang && t.type === turkishSeriesWhere.type }];
  });
  const indexed = pages.filter((p) => p.index);
  return [
    { path: usPaths.home, index: indexed.length > 0 },
    { path: usPaths.spanish, index: indexed.some((p) => p.spanish) },
    { path: usPaths.turkish, index: indexed.some((p) => p.turkish) },
    { path: usPaths.free, index: indexed.some((p) => p.free) },
    ...pages.map(({ path, index, lastModified }) => ({ path, index, lastModified })),
  ];
}


export type { TitleCard };
