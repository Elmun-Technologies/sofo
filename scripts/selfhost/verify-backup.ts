/** Non-destructive check of an offline backup or restored SQLite file. */
import { resolve } from "node:path";
import { backupSummary, verifyBackup } from "../../lib/selfhost/backup";

try {
  const args = process.argv.slice(2).filter((arg) => arg !== "--");
  const input = args[0];
  if (args.length !== 1 || !input?.trim()) throw new Error("Usage: pnpm selfhost:backup:verify /path/to/backup.db");
  const path = resolve(input);
  console.log(`[verify] ${backupSummary({ path, ...verifyBackup(path) })}`);
} catch (error) {
  console.error("[verify] failed:", error);
  process.exitCode = 1;
}
