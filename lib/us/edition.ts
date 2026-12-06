/**
 * US edition v0 (2026-12-06): the data-only US region (lib/ingest/regions.ts) rendered as pages under /us.
 * Names and slugs are English; cards and badges report Spanish audio (the US wedge, growth strategy §2.2).
 * It is not in EDITIONS: /us is its own root layout (app/us), so `[lang]` routes never serve it.
 */
import { paths, type Edition } from "../editions";
import { dataEdition, US_REGION } from "../ingest/regions";

const data = dataEdition(US_REGION);

/**
 * Routes the shared v3 components (header, catalogue, home bento, title page) link to. Sections the US pages
 * do not have yet point at the nearest page that does (kids → family movies, collections → Turkish series).
 */
export const US_EDITION: Edition = {
  ...data,
  // Sentences read "in the United States" (catalogue H1, short answer facts, FAQ, history).
  countryName: "the United States",
  dubLang: "es",
  routes: {
    home: "/us",
    search: "/us/search",
    movies: "/us/movies",
    series: "/us/series",
    anime: "/us/anime",
    kids: "/us/movies?genre=family",
    dubHub: "/us/spanish-audio",
    subHub: "/us/movies?audio=sub",
    collections: "/us/turkish-series",
    newLeaving: "/us/new-and-leaving",
    trailers: "/us",
    releases: "/us/new-and-leaving",
    myList: "/us",
    catalog: "/us/movies",
    about: "/tr/hakkinda",
    privacy: "/tr/gizlilik",
  },
};

/** The Spanish-audio wedge language of the US pages. */
export const US_DUB_LANG = "es";

export const usPaths = {
  home: "/us",
  spanish: "/us/spanish-audio",
  turkish: "/us/turkish-series",
  free: "/us/free",
  search: "/us/search",
  movies: "/us/movies",
  series: "/us/series",
  anime: "/us/anime",
  newLeaving: "/us/new-and-leaving",
  title: (type: "movie" | "tv", slug: string) => paths.title(US_EDITION, type, slug),
};

/** "Checked Dec 6, 2026" — US date in US Eastern time. */
export function usChecked(d: Date): string {
  return `Checked ${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" })}`;
}
