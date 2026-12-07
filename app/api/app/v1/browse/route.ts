import type { NextRequest } from "next/server";
import { appJson, appOptions, editionParam } from "@/lib/app-api/route-util";
import { parseServices } from "@/lib/app-api/serialize";
import { getAppBrowse } from "@/lib/app-api/v1";

export const dynamic = "force-dynamic";

const MAX_PAGE = 50;

/** GET /api/app/v1/browse?edition=tr&type=movie|tv&dub=1&sub=1&free=1&service=netflix&page=1 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const e = editionParam(sp);
  if (e instanceof Response) return e;
  const type = sp.get("type");
  if (type && type !== "movie" && type !== "tv") return appJson({ error: "type must be movie or tv" }, { status: 400 });
  const page = Number(sp.get("page") ?? "1");
  if (!Number.isInteger(page) || page < 1 || page > MAX_PAGE) return appJson({ error: `page must be 1–${MAX_PAGE}` }, { status: 400 });
  const service = parseServices(sp.get("service"))[0] ?? null;
  const flag = (k: string) => sp.get(k) === "1";
  return appJson(await getAppBrowse(e, { type: type as "movie" | "tv" | null, dub: flag("dub"), sub: flag("sub"), free: flag("free"), service }, page));
}

export const OPTIONS = appOptions;
