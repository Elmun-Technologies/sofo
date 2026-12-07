/** Pure mappers from the site's query shapes to app API v1 (lib/app-api/types.ts). Unit-tested. */
import type { ServiceRef, TitleCard } from "../catalog";
import { dubLangOf, type Edition } from "../editions";
import { imageUrl } from "../images";
import { dubTerm, subTerm } from "../lang";
import type { HistoryEvent, OfferView } from "../queries/title";
import type { AppCard, AppEditionInfo, AppEvent, AppOffer, AppSeason, AppService } from "./types";

export const MAX_SERVICES = 10;
const SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/;

export function editionInfo(e: Edition): AppEditionInfo {
  const lang = dubLangOf(e);
  return { code: e.code, country: e.country, countryName: e.countryName, lang, dubLabel: dubTerm(lang), subLabel: subTerm(lang) };
}

export function serviceOut(s: ServiceRef | { slug: string; name: string; logoPath: string | null }): AppService {
  return { slug: s.slug, name: s.name, logo: s.logoPath };
}

export function cardOut(c: TitleCard): AppCard {
  return {
    id: c.id,
    type: c.type,
    slug: c.slug,
    name: c.name,
    year: c.year,
    poster: imageUrl(c.posterPath, "w342"),
    backdrop: imageUrl(c.backdropPath, "w780"),
    score: c.score,
    genres: c.genres,
    dub: c.dub,
    sub: c.sub,
    free: c.hasFree,
    services: c.services.map(serviceOut),
  };
}

export function offerOut(o: OfferView): AppOffer {
  return {
    service: serviceOut(o.service),
    type: o.type,
    quality: o.quality,
    // Plan prices are never shown as a title's price (CLAUDE.md Ingest): only rent/buy carry one.
    price: o.type === "rent" || o.type === "buy" ? o.price : null,
    currency: o.type === "rent" || o.type === "buy" ? o.currency : null,
    url: o.url,
    leavingAt: o.leavingAt?.toISOString() ?? null,
    checkedAt: o.checkedAt.toISOString(),
    audio: { ...o.audio },
    subtitle: { ...o.subtitle },
  };
}

export function eventOut(ev: HistoryEvent): AppEvent {
  const after = ev.after as { lang?: unknown } | null;
  return {
    kind: ev.type,
    service: ev.serviceName,
    offerType: ev.offerType,
    lang: typeof after?.lang === "string" ? after.lang : null,
    at: ev.occurredAt.toISOString(),
  };
}

type Num = number | { toString(): string } | null;
export type SeasonRow = {
  number: number;
  name: string | null;
  airDate: Date | null;
  episodeCount: number | null;
  posterPath: string | null;
  episodes: { number: number; name: string | null; airDate: Date | null; runtimeMin: number | null; tmdbScore: Num }[];
  offers: { service: { slug: string; name: string; logoPath: string | null }; languages: { kind: string; lang: string; status: string }[] }[];
};

/**
 * Seasons of a series, oldest first. Dub per season comes only from that season's own offers; when the
 * series has none (per-title language data) every `dub` is null, so the app shows facts, not "not confirmed" × N.
 */
export function seasonsOut(rows: SeasonRow[], lang: string, fallbackPoster: string | null): AppSeason[] {
  const perSeason = rows.some((s) => s.offers.length > 0);
  return [...rows]
    .sort((a, b) => a.number - b.number)
    .map((s) => {
      const st = s.offers.flatMap((o) => o.languages.filter((l) => l.kind === "audio" && l.lang === lang).map((l) => l.status));
      const services = new Map<string, AppService>();
      for (const o of s.offers) if (!services.has(o.service.slug)) services.set(o.service.slug, serviceOut(o.service));
      return {
        number: s.number,
        name: s.name,
        year: s.airDate ? s.airDate.getUTCFullYear() : null,
        episodeCount: s.episodeCount ?? (s.episodes.length || null),
        poster: imageUrl(s.posterPath ?? fallbackPoster, "w342"),
        dub: perSeason ? (st.includes("confirmed_yes") ? "yes" : st.includes("confirmed_no") ? "no" : "unknown") : null,
        services: [...services.values()],
        episodes: [...s.episodes]
          .sort((a, b) => a.number - b.number)
          .map((ep) => ({
            number: ep.number,
            name: ep.name,
            airDate: ep.airDate?.toISOString() ?? null,
            runtimeMin: ep.runtimeMin,
            score: ep.tmdbScore === null ? null : Number(ep.tmdbScore),
          })),
      };
    });
}

/** `services=netflix,disney-plus` → valid, unique slugs (at most MAX_SERVICES); junk is dropped, never an error. */
export function parseServices(raw: string | null): string[] {
  if (!raw) return [];
  const out: string[] = [];
  for (const s of raw.split(",")) {
    const slug = s.trim().toLowerCase();
    if (SLUG.test(slug) && !out.includes(slug)) out.push(slug);
    if (out.length === MAX_SERVICES) break;
  }
  return out;
}

/** "Tonight on your services": dub first, then sub, keeping the popularity order within each group. */
export function rankForTonight(cards: TitleCard[], take = 12): TitleCard[] {
  const rank = (c: TitleCard) => (c.dub ? 0 : c.sub ? 1 : 2);
  return cards
    .map((c, i) => ({ c, i }))
    .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
    .slice(0, take)
    .map((x) => x.c);
}

/** Public, read-only JSON: any origin may read it (no cookies, no user data). */
export const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type",
  "access-control-max-age": "86400",
} as const;
