import type { NextRequest } from "next/server";
import { appJson, appOptions, editionParam } from "@/lib/app-api/route-util";
import { searchApp } from "@/lib/app-api/v1";
import { MAX_QUERY_LENGTH } from "@/lib/search";

export const dynamic = "force-dynamic";

/** GET /api/app/v1/search?edition=tr&q=arcane — titles only (keystrokes are not recorded). */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const e = editionParam(sp);
  if (e instanceof Response) return e;
  return appJson(await searchApp(e, (sp.get("q") ?? "").slice(0, MAX_QUERY_LENGTH)), { maxAge: 30 });
}

export const OPTIONS = appOptions;
