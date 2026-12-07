import type { EventType } from "@prisma/client";
import { db } from "../db";
import { dubLangOf, type Edition } from "../editions";
import type { LiveChange } from "./home";

const DAY = 86_400_000;
const TYPES: EventType[] = ["added", "audio_added", "subtitle_added", "leaving_announced", "removed"];

/**
 * Latest availability changes for the sitewide live ticker: one line per title × change type,
 * edition-language audio/subtitle events only (same rule as the home "Live changes" feed).
 */
export async function getLiveChanges(e: Edition, take = 14): Promise<LiveChange[]> {
  const now = new Date();
  const rows = await db.availabilityEvent.findMany({
    where: { countryCode: e.country, type: { in: TYPES }, occurredAt: { gte: new Date(now.getTime() - 30 * DAY), lte: now } },
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
    include: { service: { select: { name: true } }, title: { select: { type: true, localizations: { where: { lang: e.contentLang }, select: { name: true, slug: true } } } } },
    take: take * 4,
  });
  const seen = new Set<string>();
  const out: LiveChange[] = [];
  for (const ev of rows) {
    const loc = ev.title.localizations[0];
    if (!loc) continue;
    if ((ev.type === "audio_added" || ev.type === "subtitle_added") && (ev.after as { lang?: string } | null)?.lang !== dubLangOf(e)) continue;
    const key = `${ev.titleId}:${ev.type}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ id: ev.id, titleId: ev.titleId, type: ev.type as LiveChange["type"], name: loc.name, slug: loc.slug, titleType: ev.title.type as "movie" | "tv", service: ev.service.name, occurredAt: ev.occurredAt });
    if (out.length === take) break;
  }
  return out;
}
