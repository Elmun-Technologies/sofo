import { appleAppSiteAssociation, jsonFile } from "@/lib/app-links";
import { runtimeEnv } from "@/lib/runtime";

export const dynamic = "force-dynamic";

/** iOS universal links for the app (title pages). 404 until APP_APPLE_TEAM_ID is set. */
export function GET() {
  return jsonFile(appleAppSiteAssociation((runtimeEnv().APP_APPLE_TEAM_ID as string | undefined) ?? process.env.APP_APPLE_TEAM_ID));
}
