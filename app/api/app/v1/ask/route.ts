import type { NextRequest } from "next/server";
import { askApp } from "@/lib/app-api/ask";
import { appJson, appOptions, editionParam } from "@/lib/app-api/route-util";
import { MAX_QUERY_LENGTH } from "@/lib/search";

export const dynamic = "force-dynamic";

/** GET /api/app/v1/ask?edition=us&q=comedies with Spanish audio on Netflix — Ask sofo, no LLM. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const e = editionParam(sp);
  if (e instanceof Response) return e;
  return appJson(await askApp(e, (sp.get("q") ?? "").slice(0, MAX_QUERY_LENGTH)), { maxAge: 30 });
}

export const OPTIONS = appOptions;
