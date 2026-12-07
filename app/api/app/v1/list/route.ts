import type { NextRequest } from "next/server";
import { appJson, appOptions, editionParam } from "@/lib/app-api/route-util";
import { getAppList, LIST_MAX_IDS } from "@/lib/app-api/v1";

export const dynamic = "force-dynamic";

/** GET /api/app/v1/list?edition=tr&ids=1,2 — My list (ids stay on the device; nothing is stored here). */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const e = editionParam(sp);
  if (e instanceof Response) return e;
  const raw = (sp.get("ids") ?? "").split(",").filter(Boolean);
  if (raw.length > LIST_MAX_IDS) return appJson({ error: `At most ${LIST_MAX_IDS} ids` }, { status: 400 });
  const ids = [...new Set(raw.map(Number))].filter((n) => Number.isInteger(n) && n > 0 && n < 2 ** 31);
  return appJson(await getAppList(e, ids), { maxAge: 30 });
}

export const OPTIONS = appOptions;
