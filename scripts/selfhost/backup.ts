/** Consistent, verified online SQLite backup. See docs/selfhost-backup.md for restore steps. */
import { backupSummary, createBackup, parseBackupKeep } from "../../lib/selfhost/backup";

async function main() {
  const source = process.env.SOFO_SQLITE_PATH;
  if (!source) throw new Error("SOFO_SQLITE_PATH is not set");
  const result = await createBackup({
    source,
    directory: process.env.SOFO_BACKUP_DIR,
    keep: parseBackupKeep(process.env.SOFO_BACKUP_KEEP),
  });
  console.log(`[backup] ${result.path}: ${backupSummary(result)}`);
  for (const old of result.removed) console.log(`[backup] removed old ${old}`);
}

main().catch((err) => {
  console.error("[backup] failed:", err);
  process.exitCode = 1;
});
