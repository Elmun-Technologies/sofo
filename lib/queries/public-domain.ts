/**
 * US public-domain section (/us/public-domain, /us/movie/{slug}). The film list ships with the build
 * (lib/generated/pd-us.ts, Wikidata + Internet Archive check); names, posters and overviews come from
 * the TMDB metadata in the database (English localization). A film without metadata is not shown.
 */
import { cache } from "react";
import { db } from "../db";
import { foldQuery, parseQuery, scoreName } from "../search";
import { PD_US } from "../generated/pd-us";
import { FEATURE_MIN, withState, type PdFilmState } from "../pd/films";
import { usPdCutoffYear, usPdSince } from "../pd/us-rule";

export const PD_LANG = "en";
export const pdPaths = {
  hub: "/us/public-domain",
  film: (slug: string) => `/us/movie/${slug}`,
};

export type PdCard = PdFilmState & {
  titleId: number;
  name: string;
  slug: string;
  overview: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  genres: string[];
  runtime: number | null;
  popularity: number;
};

const byTmdb = new Map(PD_US.map((f) => [f.tmdbId, f]));

async function cardsFor(tmdbIds: number[], now: Date): Promise<PdCard[]> {
  if (!tmdbIds.length) return [];
  const rows = await db.title.findMany({
    where: { type: "movie", tmdbId: { in: tmdbIds }, localizations: { some: { lang: PD_LANG } } },
    include: { localizations: { where: { lang: PD_LANG } } },
  });
  return rows.flatMap((t) => {
    const film = byTmdb.get(t.tmdbId);
    const loc = t.localizations[0];
    if (!film || !loc) return [];
    return [{
      ...withState(film, now),
      titleId: t.id,
      name: loc.name,
      slug: loc.slug,
      overview: loc.overview,
      posterPath: t.posterPath,
      backdropPath: t.backdropPath,
      genres: t.genres,
      runtime: t.runtimeMin ?? film.runtimeMin,
      popularity: t.popularity ?? 0,
    }];
  });
}

/** Indexable: playable or announced, with a poster and an English overview (quality gate). */
export const pdIndexable = (c: PdCard) => !!c.posterPath && !!c.overview?.trim();

const byPopularity = (a: PdCard, b: PdCard) => b.popularity - a.popularity || a.name.localeCompare(b.name);

export const getPdHub = cache(async (now: Date = new Date()) => {
  const cards = await cardsFor(PD_US.map((f) => f.tmdbId), now);
  const nextYear = usPdCutoffYear(now) + 1;
  const upcoming = cards.filter((c) => !c.playable && c.year === nextYear).sort(byPopularity);
  const playable = cards.filter((c) => c.playable);
  return {
    nextDate: usPdSince(nextYear),
    nextYear,
    daysToNext: Math.max(0, Math.ceil((usPdSince(nextYear).getTime() - now.getTime()) / 86_400_000)),
    upcoming,
    features: playable.filter((c) => (c.runtime ?? 0) >= FEATURE_MIN).sort(byPopularity),
    // Unknown runtime (mostly early cinema without TMDB runtime) goes with the shorts, never dropped.
    shorts: playable.filter((c) => (c.runtime ?? 0) < FEATURE_MIN).sort(byPopularity),
    lastChecked: cards.reduce<string | null>((m, c) => (!m || c.checkedAt > m ? c.checkedAt : m), null),
  };
});

export const getPdFilm = cache(async (slug: string, now: Date = new Date()) => {
  const loc = await db.titleLocalization.findFirst({ where: { lang: PD_LANG, slug }, select: { title: { select: { tmdbId: true, type: true } } } });
  if (!loc || loc.title.type !== "movie" || !byTmdb.has(loc.title.tmdbId)) return null;
  const [card] = await cardsFor([loc.title.tmdbId], now);
  if (!card) return null;
  const credits = await db.credit.findMany({
    where: { titleId: card.titleId, job: { in: ["Director", "Actor"] } },
    include: { person: { select: { name: true } } },
    orderBy: { order: "asc" },
    take: 12,
  });
  const directors = credits.filter((c) => c.job === "Director").map((c) => c.person.name);
  const cast = credits.filter((c) => c.job === "Actor").slice(0, 6).map((c) => c.person.name);
  // More from the same year band (±3 years), playable, for the "More free classics" row.
  const hub = await getPdHub(now);
  const related = [...hub.features, ...hub.shorts].filter((c) => c.tmdbId !== card.tmdbId && Math.abs(c.year - card.year) <= 3).slice(0, 6);
  return { ...card, directors, cast, related };
});

/** Sitemap / inventory: hub + indexable film pages. */
export async function getPdInventory(now: Date = new Date()) {
  const hub = await getPdHub(now);
  const films = [...hub.upcoming, ...hub.features, ...hub.shorts];
  return [
    { path: pdPaths.hub, index: films.length > 0, lastModified: hub.lastChecked ? new Date(hub.lastChecked) : undefined },
    ...films.map((c) => ({ path: pdPaths.film(c.slug), index: pdIndexable(c), lastModified: new Date(c.checkedAt) })),
  ];
}

/** Every listed film with metadata: next January's class, then features, then shorts. */
export async function getPdCards(now: Date = new Date()): Promise<PdCard[]> {
  const hub = await getPdHub(now);
  return [...hub.upcoming, ...hub.features, ...hub.shorts];
}

/** Name search over the public-domain list (same normalization and scoring as site search). */
export async function searchPd(query: string, limit: number, now: Date = new Date()): Promise<{ query: string; hits: PdCard[]; strong: boolean }> {
  const { display, match } = parseQuery(query);
  if (!match) return { query: display, hits: [], strong: false };
  const scored = (await getPdCards(now))
    .map((c) => ({ c, s: scoreName(match, foldQuery(c.name)) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.c.popularity - a.c.popularity);
  return { query: display, hits: scored.slice(0, limit).map((x) => x.c), strong: (scored[0]?.s ?? 0) >= 1.8 };
}

export async function getPdByTitleId(titleId: number, now: Date = new Date()): Promise<PdCard | null> {
  return (await getPdCards(now)).find((c) => c.titleId === titleId) ?? null;
}
