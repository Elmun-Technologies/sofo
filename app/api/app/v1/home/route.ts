import type { NextRequest } from "next/server";
import { appJson, appOptions, editionParam } from "@/lib/app-api/route-util";
import { parseServices } from "@/lib/app-api/serialize";
import { getAppHome } from "@/lib/app-api/v1";

export const dynamic = "force-dynamic";

/** GET /api/app/v1/home?edition=tr&services=netflix,disney-plus — the app's "Tonight" screen. */
export async function GET(req: NextRequest) {
  const e = editionParam(req.nextUrl.searchParams);
  if (e instanceof Response) return e;
  return appJson(await getAppHome(e, parseServices(req.nextUrl.searchParams.get("services"))));
}

export const OPTIONS = appOptions;
