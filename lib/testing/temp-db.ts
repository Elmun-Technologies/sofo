/** Unit tests only: a migrated SQLite file in the OS temp folder, installed as the `db` client. */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { applyMigrations, loadDemoData } from "../d1-setup";
import { createSqliteClient, setDb, type Db } from "../db";
import { openSqliteFile } from "../sqlite-file";

export async function openTempDb(opts: { demo?: boolean } = {}): Promise<{ db: Db; path: string; close: () => Promise<void> }> {
  const dir = mkdtempSync(join(tmpdir(), "zuu-test-"));
  const path = join(dir, "test.db");
  const raw = openSqliteFile(path);
  await applyMigrations(raw.db);
  if (opts.demo) await loadDemoData(raw.db);
  raw.close();
  const db = createSqliteClient(path);
  setDb(db);
  return {
    db,
    path,
    close: async () => {
      setDb(undefined);
      await db.$disconnect();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
