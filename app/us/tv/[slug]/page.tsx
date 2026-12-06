import type { Metadata } from "next";
import { UsTitlePage, usTitleMetadata } from "@/components/us/us-title-page";

// Reads the database at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return usTitleMetadata("tv", (await params).slug);
}

export default async function UsSeriesPage({ params }: Props) {
  return <UsTitlePage type="tv" slug={(await params).slug} />;
}
