import { checkBearerAuth } from "@/lib/admin/auth";
import { recordRejection } from "@/lib/http/reject-stats";
import { applyMigrations, clearDemoData, hasRealData, loadDemoData, type SqlDb } from "@/lib/d1-setup";
import { runtimeEnv, SQLITE_PATH } from "@/lib/runtime";
import { DEMO_DATA } from "@/lib/site";
import { JsonBodyError, JSON_BODY_LIMITS, readJsonBody } from "@/lib/http/json-body";
import { openSqliteFile } from "@/lib/sqlite-file";

export const dynamic = "force-dynamic";

/**
 * POST /api/setup  (Authorization: Bearer $SETUP_TOKEN)
 *   {"action":"migrate"}  apply pending D1 migrations
 *   {"action":"demo"}     migrate + load sample data (demo mode only, refuses if real data exists)
 *   {"action":"clear-demo"} migrate + delete the sample rows, keep base services (before the first real import)
 * 404 when SETUP_TOKEN is not configured.
 */
export async function POST(req: Request) {
  const vars = runtimeEnv() as { DB?: SqlDb; SETUP_TOKEN?: string };
  const token = vars.SETUP_TOKEN ?? process.env.SETUP_TOKEN;
  if (!token || (!vars.DB && !SQLITE_PATH)) return new Response("Not found", { status: 404 });

  if (!(await checkBearerAuth(req.headers.get("authorization"), token))) {
    recordRejection("auth");
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await readJsonBody(req, JSON_BODY_LIMITS.setup);
  } catch (error) {
    if (error instanceof JsonBodyError) return Response.json({ error: error.message }, { status: error.status });
    throw error;
  }
  const action = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>).action : undefined;
  // Validate before opening the database or applying any migration. JSON null is not an object.
  if (action !== "migrate" && action !== "demo" && action !== "clear-demo") {
    return Response.json({ error: 'action must be "migrate", "demo" or "clear-demo"' }, { status: 400 });
  }
  // Self-hosted (ADR 0003): a short-lived connection to the same SQLite file the app uses.
  const file = SQLITE_PATH ? openSqliteFile(SQLITE_PATH) : null;
  try {
    return await run(file?.db ?? vars.DB!, action);
  } finally {
    file?.close();
  }
}

async function run(db: SqlDb, action: string | undefined): Promise<Response> {
  const migrated = await applyMigrations(db);
  if (action === "migrate") return Response.json({ migrated });
  if (action === "demo") {
    if (!DEMO_DATA) return Response.json({ error: "demo mode is off" }, { status: 409 });
    if (await hasRealData(db)) return Response.json({ error: "database has ingested data; refusing to overwrite" }, { status: 409 });
    return Response.json({ migrated, demo: await loadDemoData(db) });
  }
  if (action === "clear-demo") {
    if (await hasRealData(db)) return Response.json({ error: "database has ingested data; nothing to clear" }, { status: 409 });
    return Response.json({ migrated, cleared: await clearDemoData(db) });
  }
  return Response.json({ error: 'action must be "migrate", "demo" or "clear-demo"' }, { status: 400 });
}
