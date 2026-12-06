import type { MetadataRoute } from "next";
import { getPdInventory } from "@/lib/queries/public-domain";
import { getUsInventory } from "@/lib/queries/us";
import { getAllPageInventory } from "@/lib/seo/pages";
import { DEMO_DATA, siteUrl } from "@/lib/site";

/** Only indexable URLs (quality gate, PRD §10). Rebuilt hourly. */
// Reads D1 at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (DEMO_DATA) return [];
  const base = siteUrl();
  // Editions (TR) + the US edition v0 + its public-domain section. A PD film also on US streaming shares
  // /us/movie/{slug} (the PD page wins), so URLs are de-duplicated.
  const [pages, us, pd] = await Promise.all([getAllPageInventory(), getUsInventory(), getPdInventory()]);
  const seen = new Set<string>();
  return [
    { url: new URL("/", base).toString() },
    ...[...pages, ...us, ...pd]
      .filter((p) => p.index && !seen.has(p.path) && seen.add(p.path))
      .map((p) => ({ url: new URL(p.path, base).toString(), ...(p.lastModified ? { lastModified: p.lastModified } : {}) })),
  ];
}
