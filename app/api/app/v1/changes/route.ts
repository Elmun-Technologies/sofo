import type { NextRequest } from "next/server";
import { appJson, appOptions, editionParam } from "@/lib/app-api/route-util";
import { getAppChanges } from "@/lib/app-api/v1";

export const dynamic = "force-dynamic";

/** GET /api/app/v1/changes?edition=tr&kind=new|leaving — the "New & leaving" calendar. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const e = editionParam(sp);
  if (e instanceof Response) return e;
  const kind = sp.get("kind") ?? "new";
  if (kind !== "new" && kind !== "leaving") return appJson({ error: "kind must be new or leaving" }, { status: 400 });
  return appJson(await getAppChanges(e, kind));
}

export const OPTIONS = appOptions;
