/**
 * US edition v0 (2026-12-06): the data-only US region (lib/ingest/regions.ts) rendered as pages under /us.
 * Names and slugs are English; cards and badges report Spanish audio (the US wedge, growth strategy §2.2).
 * It is not in EDITIONS: /us is its own root layout (app/us), so `[lang]` routes never serve it.
 */
import { paths, type Edition } from "../editions";
import { dataEdition, US_REGION } from "../ingest/regions";

export const US_EDITION: Edition = { ...dataEdition(US_REGION), dubLang: "es" };

/** The Spanish-audio wedge language of the US pages. */
export const US_DUB_LANG = "es";

export const usPaths = {
  home: "/us",
  spanish: "/us/spanish-audio",
  turkish: "/us/turkish-series",
  free: "/us/free",
  search: "/us/search",
  title: (type: "movie" | "tv", slug: string) => paths.title(US_EDITION, type, slug),
};

/** "Checked Dec 6, 2026" — US date in US Eastern time. */
export function usChecked(d: Date): string {
  return `Checked ${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" })}`;
}
