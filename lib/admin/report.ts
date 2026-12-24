/** Monthly change report per country (V8): real recorded events only. Pure summary + one query. */
import type { EventType, Prisma } from "@prisma/client";
import { db } from "../db";
import type { Edition } from "../editions";

export type ReportEvent = {
  type: EventType;
  titleId: number;
  title: string;
  slug: string | null;
  titleType: "movie" | "tv";
  popularity: number;
  service: string;
  /** Language of audio/subtitle events */
  lang: string | null;
  occurredAt: Date;
};

export type ReportRow = { service: string; added: number; removed: number; dubs: number; priceChanges: number };
export type MonthReport = {
  rows: ReportRow[];
  newDubs: ReportEvent[];
  arrivals: ReportEvent[];
  departures: ReportEvent[];
};

/** "2026-12" → UTC range; anything else → the current month. */
export function parseMonth(v: unknown, now = new Date()): { key: string; from: Date; to: Date; prev: string; next: string | null } {
  const key = typeof v === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(v) ? v : now.toISOString().slice(0, 7);
  const [y, m] = key.split("-").map(Number) as [number, number];
  const month = (offset: number) => new Date(Date.UTC(y, m - 1 + offset, 1));
  return { key, from: month(0), to: month(1), prev: month(-1).toISOString().slice(0, 7), next: month(1) <= now ? month(1).toISOString().slice(0, 7) : null };
}

/** One title counts once per service and kind: several qualities or a flapping offer are one change. */
export function summarizeMonth(events: ReportEvent[], editionLang: string): MonthReport {
  const rows = new Map<string, ReportRow>();
  const seen = new Set<string>();
  const out: MonthReport = { rows: [], newDubs: [], arrivals: [], departures: [] };
  for (const ev of events) {
    const kind =
      ev.type === "added" ? "added" : ev.type === "removed" ? "removed" : ev.type === "price_change" ? "priceChanges" : ev.type === "audio_added" && ev.lang === editionLang ? "dubs" : null;
    if (!kind) continue;
    const key = `${kind}:${ev.titleId}:${ev.service}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const row = rows.get(ev.service) ?? { service: ev.service, added: 0, removed: 0, dubs: 0, priceChanges: 0 };
    row[kind]++;
    rows.set(ev.service, row);
    if (kind === "dubs") out.newDubs.push(ev);
    if (kind === "added") out.arrivals.push(ev);
    if (kind === "removed") out.departures.push(ev);
  }
  const byPopularity = (a: ReportEvent, b: ReportEvent) => b.popularity - a.popularity;
  out.rows = [...rows.values()].sort((a, b) => a.service.localeCompare(b.service));
  for (const list of [out.newDubs, out.arrivals, out.departures]) list.sort(byPopularity);
  return out;
}

const langOf = (v: Prisma.JsonValue): string | null => {
  const lang = v && typeof v === "object" && !Array.isArray(v) ? v.lang : null;
  return typeof lang === "string" ? lang : null;
};

export async function loadMonth(e: Edition, from: Date, to: Date): Promise<ReportEvent[]> {
  const rows = await db.availabilityEvent.findMany({
    where: { countryCode: e.country, occurredAt: { gte: from, lt: to }, type: { in: ["added", "removed", "price_change", "audio_added"] } },
    select: {
      type: true,
      titleId: true,
      after: true,
      occurredAt: true,
      service: { select: { name: true } },
      title: { select: { type: true, originalTitle: true, popularity: true, localizations: { where: { lang: e.contentLang }, select: { name: true, slug: true } } } },
    },
    orderBy: { occurredAt: "asc" },
  });
  return rows.map((r) => ({
    type: r.type,
    titleId: r.titleId,
    title: r.title.localizations[0]?.name ?? r.title.originalTitle,
    slug: r.title.localizations[0]?.slug ?? null,
    titleType: r.title.type,
    popularity: r.title.popularity ?? 0,
    service: r.service.name,
    lang: langOf(r.after),
    occurredAt: r.occurredAt,
  }));
}

/** Quotes every cell; a leading = + - @ would run as a formula in Excel and Sheets. */
export function toCsv(rows: (string | number)[][]): string {
  const cell = (v: string | number) => {
    const s = String(v);
    return `"${(typeof v === "string" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  return `\ufeff${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;
}
