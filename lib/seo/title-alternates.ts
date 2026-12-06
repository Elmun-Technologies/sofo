/**
 * Cross-edition hreflang for one title: the same movie/series on every edition where its page passes the
 * index quality gate (TR edition, US edition v0). A page always lists itself; another edition is listed only
 * when that page is indexable, so hreflang never points at a noindex page.
 */
import { db } from "../db";
import { EDITIONS, paths, type Edition } from "../editions";
import { qualityGate } from "../quality-gate";
import { US_EDITION } from "../us/edition";
import type { HreflangPaths } from "./hreflang";

export const TITLE_EDITIONS: Edition[] = [...Object.values(EDITIONS), US_EDITION];

export type EditionLink = { edition: Edition; path: string };

/** Indexable pages of this title per edition (hreflang → path), plus the link details. */
export async function titleEditionLinks(titleId: number, now = new Date()): Promise<EditionLink[]> {
  const title = await db.title.findUnique({
    where: { id: titleId },
    select: {
      type: true,
      year: true,
      posterPath: true,
      localizations: { select: { lang: true, name: true, overview: true, slug: true } },
      offers: { where: { isActive: true, seasonId: null, episodeId: null, countryCode: { in: TITLE_EDITIONS.map((e) => e.country) } }, select: { countryCode: true, checkedAt: true } },
    },
  });
  if (!title) return [];
  return TITLE_EDITIONS.flatMap((e) => {
    const loc = title.localizations.find((l) => l.lang === e.contentLang);
    if (!loc) return [];
    const gate = qualityGate(
      { name: loc.name, overview: loc.overview, posterPath: title.posterPath, year: title.year, activeOfferCheckedAt: title.offers.filter((o) => o.countryCode === e.country).map((o) => o.checkedAt) },
      now,
    );
    return gate.index ? [{ edition: e, path: paths.title(e, title.type, loc.slug) }] : [];
  });
}

/** hreflang map: this page itself + every other indexable edition page. */
export function hreflangPaths(self: { edition: Edition; path: string }, links: EditionLink[]): HreflangPaths {
  const out: HreflangPaths = { [self.edition.hreflang]: self.path };
  for (const l of links) if (l.edition.code !== self.edition.code) out[l.edition.hreflang] = l.path;
  return out;
}
