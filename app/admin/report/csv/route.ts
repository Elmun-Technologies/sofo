import { adminEdition } from "@/lib/admin/edition";
import { isAdminRequest } from "@/lib/admin/auth";
import { loadMonth, parseMonth, toCsv } from "@/lib/admin/report";

/** GET /admin/report/csv?month=2026-12&edition=tr — every recorded event of the month (behind proxy.ts, re-checked here). */
export async function GET(req: Request) {
  if (!(await isAdminRequest(req.headers.get("authorization")))) return new Response("Not found", { status: 404 });
  const sp = new URL(req.url).searchParams;
  const e = adminEdition(sp.get("edition") ?? undefined);
  const month = parseMonth(sp.get("month"));
  const events = await loadMonth(e, month.from, month.to);
  const csv = toCsv([["date", "country", "service", "event", "title", "type", "language"], ...events.map((x) => [x.occurredAt.toISOString().slice(0, 10), e.country, x.service, x.type, x.title, x.titleType, x.lang ?? ""])]);
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="zuu-${e.code}-${month.key}.csv"`, "Cache-Control": "no-store" } });
}
