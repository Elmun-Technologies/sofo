/** Links opened on the phone (sofo web URLs via app/universal links, `sofo://…`) → app routes (`lib/links.ts`). */
import { appPathFor } from "@/lib/links";

export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    return appPathFor(path);
  } catch {
    return "/";
  }
}
