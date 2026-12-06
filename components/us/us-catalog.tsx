import type { Metadata } from "next";
import { CatalogPage, catalogMetadata } from "@/components/catalog/catalog-page";
import type { CatalogKind } from "@/lib/queries/catalog-pages";
import { US_EDITION } from "@/lib/us/edition";

type SearchParams = Record<string, string | string[] | undefined>;

const BASE: Record<CatalogKind, string> = { movies: US_EDITION.routes.movies, series: US_EDITION.routes.series, anime: US_EDITION.routes.anime };

/** The TR v3 catalogue (CatalogPage) on US data: US offers only, Spanish audio / subtitle filters. */
export async function usCatalogMetadata(kind: CatalogKind, sp: SearchParams): Promise<Metadata> {
  const m = await catalogMetadata(US_EDITION, kind, BASE[kind], sp);
  const canonical = typeof m.alternates?.canonical === "string" ? m.alternates.canonical : BASE[kind];
  // US pages have no other-language twin: en-US only, no "/" x-default.
  return { ...m, alternates: { canonical, languages: { "en-US": canonical } } };
}

export function UsCatalog({ kind, searchParams }: { kind: CatalogKind; searchParams: SearchParams }) {
  return <CatalogPage edition={US_EDITION} kind={kind} base={BASE[kind]} searchParams={searchParams} />;
}
