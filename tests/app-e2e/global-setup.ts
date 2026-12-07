import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The web export must point at the test site, or every screen would call another server. */
export default function globalSetup() {
  const dir = "mobile/dist/_expo/static/js/web";
  const want = "http://127.0.0.1:3300";
  const how = `cd mobile && EXPO_PUBLIC_SOFO_API=${want} npx expo export --platform web --output-dir dist`;
  if (!existsSync(dir)) throw new Error(`No app web export. Run: ${how}`);
  const bundles = readdirSync(dir).filter((f) => f.endsWith(".js"));
  if (!bundles.some((f) => readFileSync(join(dir, f), "utf8").includes(want))) throw new Error(`mobile/dist was exported for another API origin. Run: ${how}`);
}
