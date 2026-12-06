import type { MetadataRoute } from "next";
import { getPdInventory } from "@/lib/queries/public-domain";
import { getAllPageInventory } from "@/lib/seo/pages";
import { DEMO_DATA, siteUrl } from "@/lib/site";

/** Only indexable URLs (quality gate, PRD §10). Rebuilt hourly. */
// Reads D1 at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (DEMO_DATA) return [];
  const base = siteUrl();
  // Editions (TR) + the US public-domain section (/us/public-domain, /us/movie/{slug}).
  const [pages, pd] = await Promise.all([getAllPageInventory(), getPdInventory()]);
  return [
    { url: new URL("/", base).toString() },
    ...[...pages, ...pd]
      .filter((p) => p.index)
      .map((p) => ({ url: new URL(p.path, base).toString(), ...(p.lastModified ? { lastModified: p.lastModified } : {}) })),
  ];
}
