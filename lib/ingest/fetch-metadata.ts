/** TMDB requests for one title in every language the live editions need. Runner side only (needs TMDB_API_KEY). */
import { EDITIONS } from "../editions";
import { EXTRA_LANGUAGES, getMovie, getTv } from "../sources/tmdb";
import { mapMovie, mapTv, withLanguage, type TitleMetadata } from "./metadata";

/** Content languages beyond the always-fetched tr and en. */
export function extraLanguages(editions = EDITIONS): string[] {
  return [...new Set(Object.values(editions).map((e) => e.contentLang))].filter((l) => l in EXTRA_LANGUAGES);
}

export async function fetchTitleMetadata(key: { tmdbId: number; type: "movie" | "tv" }, languages = extraLanguages()): Promise<TitleMetadata> {
  let meta =
    key.type === "movie"
      ? mapMovie(await getMovie(key.tmdbId, "tr-TR"), await getMovie(key.tmdbId, "en-US"))
      : mapTv(await getTv(key.tmdbId, "tr-TR"), await getTv(key.tmdbId, "en-US"));
  for (const lang of languages) {
    const request = EXTRA_LANGUAGES[lang]!;
    meta = withLanguage(meta, lang, key.type === "movie" ? await getMovie(key.tmdbId, request) : await getTv(key.tmdbId, request));
  }
  return meta;
}
