/** Public-domain films (US) as shipped in lib/generated/pd-us.ts, with the live date rule applied. */
import { isUsPublicDomain, usPdSince } from "./us-rule";

export type PdFilm = {
  tmdbId: number;
  wikidataId: string;
  /** Internet Archive identifier */
  ia: string;
  /** Earliest publication date YYYY-MM-DD */
  published: string;
  runtimeMin: number | null;
  sound: string | null;
  /** When the archive copy was checked (YYYY-MM-DD) */
  checkedAt: string;
};

export type PdFilmState = PdFilm & { year: number; playable: boolean; pdSince: Date };

export function withState(f: PdFilm, now: Date): PdFilmState {
  const year = Number(f.published.slice(0, 4));
  return { ...f, year, playable: isUsPublicDomain(year, now), pdSince: usPdSince(year) };
}

/** Feature length for the hub's main shelf (shorts get their own). */
export const FEATURE_MIN = 40;
