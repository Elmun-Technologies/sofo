import type { Metadata } from "next";
import { UsCatalog, usCatalogMetadata } from "@/components/us/us-catalog";

// Reads the database and searchParams at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return usCatalogMetadata("series", await searchParams);
}

export default async function UsSeriesPage({ searchParams }: Props) {
  return <UsCatalog kind="series" searchParams={await searchParams} />;
}
