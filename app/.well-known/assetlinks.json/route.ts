import { androidAssetLinks, jsonFile } from "@/lib/app-links";
import { runtimeEnv } from "@/lib/runtime";

export const dynamic = "force-dynamic";

/** Android app links for the app (title pages). 404 until APP_ANDROID_SHA256 is set. */
export function GET() {
  return jsonFile(androidAssetLinks((runtimeEnv().APP_ANDROID_SHA256 as string | undefined) ?? process.env.APP_ANDROID_SHA256));
}
