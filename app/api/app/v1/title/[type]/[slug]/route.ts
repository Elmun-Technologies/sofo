import type { NextRequest } from "next/server";
import { appJson, appOptions, editionParam } from "@/lib/app-api/route-util";
import { getAppTitle } from "@/lib/app-api/v1";

export const dynamic = "force-dynamic";

/** GET /api/app/v1/title/{movie|tv}/{slug}?edition=tr — one title: short answer, offers, languages, history. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ type: string; slug: string }> }) {
  const e = editionParam(req.nextUrl.searchParams);
  if (e instanceof Response) return e;
  const { type, slug } = await ctx.params;
  if ((type !== "movie" && type !== "tv") || !/^[a-z0-9-]{1,200}$/.test(slug)) return appJson({ error: "Not found" }, { status: 404 });
  const t = await getAppTitle(e, type, slug);
  // A title Sofo never checked in this country is a 404 — never "not available".
  return t ? appJson(t) : appJson({ error: "Not found" }, { status: 404 });
}

export const OPTIONS = appOptions;
