import { revalidatePath } from "next/cache";
import { checkBearerAuth } from "@/lib/admin/auth";
import { recordRejection } from "@/lib/http/reject-stats";
import { db } from "@/lib/db";
import { ingestTitleAvailability, upsertTitleMetadata } from "@/lib/ingest/apply";
import { parseIngestBatch, PayloadError } from "@/lib/ingest/payload";
import { runtimeEnv } from "@/lib/runtime";
import { JsonBodyError, JSON_BODY_LIMITS, readJsonBody } from "@/lib/http/json-body";

export const dynamic = "force-dynamic";

/**
 * POST /api/ingest  (Authorization: Bearer $INGEST_TOKEN) — production write path for ingested data.
 *   {"kind":"known","items":[{tmdbId,type}],"lang"?} → which titles already exist, with a name in `lang` (skip their metadata)
 *   {"kind":"metadata","items":[TitleMetadata]}      → upsert titles (≤10 per request)
 *   {"kind":"availability","items":[SnapshotTitle]}  → diff + apply offers/events (≤25 per request)
 * The runner (scripts/ingest/push.ts) holds the API keys; the Worker only persists normalized data.
 * 404 when INGEST_TOKEN is not configured.
 */
export async function POST(req: Request) {
  const token = (runtimeEnv().INGEST_TOKEN as string | undefined) ?? process.env.INGEST_TOKEN;
  if (!token) return new Response("Not found", { status: 404 });

  if (!(await checkBearerAuth(req.headers.get("authorization"), token))) {
    recordRejection("auth");
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  let batch;
  try {
    batch = parseIngestBatch(await readJsonBody(req, JSON_BODY_LIMITS.ingest));
  } catch (err) {
    if (err instanceof JsonBodyError) return Response.json({ error: err.message }, { status: err.status });
    const message = err instanceof PayloadError ? err.message : "body must be JSON";
    return Response.json({ error: message }, { status: 400 });
  }

  if (batch.kind === "known") {
    // One scan instead of an IN list: D1 caps a statement at 100 bound values.
    const rows = await db.title.findMany({ where: batch.lang ? { localizations: { some: { lang: batch.lang } } } : {}, select: { tmdbId: true, type: true } });
    const have = new Set(rows.map((r) => `${r.tmdbId}:${r.type}`));
    return Response.json({ known: batch.items.filter((k) => have.has(`${k.tmdbId}:${k.type}`)) });
  }

  const errors: { tmdbId: number; error: string }[] = [];

  if (batch.kind === "metadata") {
    let created = 0;
    let updated = 0;
    for (const meta of batch.items) {
      try {
        const result = await upsertTitleMetadata(meta);
        if (result.created) created++;
        else updated++;
      } catch (err) {
        errors.push({ tmdbId: meta.tmdbId, error: err instanceof Error ? err.message.slice(0, 300) : String(err) });
      }
    }
    if (created + updated > 0) revalidatePath("/", "layout");
    return Response.json({ kind: "metadata", created, updated, errors }, { status: errors.length ? 207 : 200 });
  }

  const totals = { created: 0, updated: 0, deactivated: 0, unchanged: 0, events: 0, skipped: 0 };
  // Offers left out because the service has no row here: {"gain": 4} — reported, not an error.
  const unknownServices: Record<string, number> = {};
  for (const snapshot of batch.items) {
    try {
      const result = await ingestTitleAvailability(snapshot);
      if (!result.titleId) {
        totals.skipped++;
        continue;
      }
      totals.created += result.created;
      totals.updated += result.updated;
      totals.deactivated += result.deactivated;
      totals.unchanged += result.unchanged;
      totals.events += result.events;
      for (const slug of result.unknownServices ?? []) unknownServices[slug] = (unknownServices[slug] ?? 0) + 1;
    } catch (err) {
      errors.push({ tmdbId: snapshot.tmdbId, error: err instanceof Error ? err.message.slice(0, 300) : String(err) });
    }
  }
  // New data → drop cached pages (home, catalogue, service pages revalidate hourly otherwise).
  if (totals.created + totals.updated + totals.deactivated + totals.events > 0) revalidatePath("/", "layout");
  return Response.json({ kind: "availability", ...totals, unknownServices, errors }, { status: errors.length ? 207 : 200 });
}
