/**
 * Starter lists for the first SEO pages (keyword map 2026-12-16, "First 10 pages").
 * A preset only *suggests* titles: the editor creates a draft list from it, checks every
 * title, writes the intro and publishes by hand. Nothing here is published automatically.
 */
import type { Edition } from "../editions";

export type PresetLangKind = "audio" | "subtitle";

export type ListPreset = {
  slug: string;
  /** Suggested list title in the edition language (editor may change it). */
  name: string;
  /** Search phrase this list targets (from the keyword map). */
  query: string;
  type?: "movie" | "tv";
  originalLangs?: string[];
  /** English TMDB genre name, e.g. "Action". */
  genre?: string;
  animation?: boolean;
  /** Only offers on this service count; otherwise any service. */
  service?: string;
  kind: PresetLangKind;
};

/** Fewest confirmed titles before a list is worth publishing (thin pages hurt; founder may change it). */
export const MIN_LIST_ITEMS = 12;
/** Most candidates copied into a new draft. */
export const MAX_DRAFT_ITEMS = 30;

const PRESETS: Record<string, ListPreset[]> = {
  tr: [
    {
      slug: "kore-dizileri-netflix",
      name: "Netflix'te Türkçe dublajlı Kore dizileri",
      query: "türkçe dublaj kore dizileri netflix",
      type: "tv",
      originalLangs: ["ko"],
      service: "netflix",
      kind: "audio",
    },
    {
      slug: "hint-filmleri-netflix",
      name: "Netflix'te Türkçe dublajlı Hint filmleri",
      query: "türkçe dublaj hint filmleri netflix",
      type: "movie",
      originalLangs: ["hi", "te", "ta", "ml", "kn"],
      service: "netflix",
      kind: "audio",
    },
    {
      slug: "aksiyon-filmleri",
      name: "Türkçe dublajlı aksiyon filmleri",
      query: "türkçe dublaj aksiyon filmleri",
      type: "movie",
      genre: "Action",
      kind: "audio",
    },
    {
      slug: "anime",
      name: "Türkçe dublajlı animeler",
      query: "türkçe dublaj anime netflix",
      originalLangs: ["ja"],
      animation: true,
      kind: "audio",
    },
  ],
  en: [
    {
      slug: "crunchyroll-anime",
      name: "English dub anime on Crunchyroll",
      query: "crunchyroll english dub anime",
      originalLangs: ["ja"],
      animation: true,
      service: "crunchyroll",
      kind: "audio",
    },
  ],
};

export function presetsFor(e: Edition): ListPreset[] {
  return PRESETS[e.code] ?? [];
}

export function findPreset(e: Edition, slug: string): ListPreset | undefined {
  return presetsFor(e).find((p) => p.slug === slug);
}

/** What the matcher needs to know about one title in one edition. */
export type PresetCandidate = {
  id: number;
  type: "movie" | "tv";
  originalLang: string;
  genres: string[];
  isAnimation: boolean;
  popularity: number | null;
  /** Service slugs with an active title-level offer that confirms the edition language, per kind. */
  confirmed: Record<PresetLangKind, string[]>;
};

export function matchesPreset(c: PresetCandidate, p: ListPreset): boolean {
  if (p.type && c.type !== p.type) return false;
  if (p.originalLangs && !p.originalLangs.includes(c.originalLang)) return false;
  if (p.genre && !c.genres.includes(p.genre)) return false;
  if (p.animation && !c.isAnimation) return false;
  const services = c.confirmed[p.kind];
  return p.service ? services.includes(p.service) : services.length > 0;
}

/** Matching titles, most popular first (TMDB popularity; unknown last, then id for a stable order). */
export function rankCandidates(all: PresetCandidate[], p: ListPreset): PresetCandidate[] {
  return all
    .filter((c) => matchesPreset(c, p))
    .sort((a, b) => (b.popularity ?? -1) - (a.popularity ?? -1) || a.id - b.id);
}
