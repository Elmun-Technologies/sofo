import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { copyFileSync, existsSync, linkSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import Database from "better-sqlite3";
import { BACKUP_LOCK, createBackup, parseBackupKeep, verifyBackup } from "./backup";

let root: string;
let source: string;
let directory: string;
function seed(path: string) {
  const db = new Database(path);
  db.exec("CREATE TABLE title (id INTEGER PRIMARY KEY, name TEXT); INSERT INTO title VALUES (1, 'Birinchi')");
  db.close();
}
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sofo-backup-test-"));
  source = join(root, "source.db");
  directory = join(root, "backups");
  seed(source);
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("backup configuration", () => {
  it("defaults to seven and accepts positive integers", () => {
    expect(parseBackupKeep(undefined)).toBe(7);
    expect(parseBackupKeep(" 2 ")).toBe(2);
  });
  it.each(["0", "-1", "1.5", "NaN", "Infinity", "", " ", "1e2", "0x10", "9007199254740992"])("rejects unsafe retention %j", (value) => {
    expect(() => parseBackupKeep(value)).toThrow("positive integer");
  });
  it("rejects invalid options before creating directories or deleting copies", async () => {
    await expect(createBackup({ source, directory, keep: 0 })).rejects.toThrow("positive integer");
    expect(existsSync(directory)).toBe(false);
    await expect(createBackup({ source, directory: " " })).rejects.toThrow("must not be empty");
    await expect(createBackup({ source: join(root, "missing.db"), directory })).rejects.toThrow();
    expect(existsSync(directory)).toBe(false);
    expect(verifyBackup(source).titles).toBe(1);
  });
});

describe("verified online snapshots and rotation", () => {
  it("does not overwrite even at the identical millisecond", async () => {
    const now = new Date("2026-12-04T09:31:00.123Z");
    const first = await createBackup({ source, directory, now });
    const db = new Database(source);
    db.exec("INSERT INTO title VALUES (2, 'Ikkinchi')");
    db.close();
    const second = await createBackup({ source, directory, now });
    expect(first.path).not.toBe(second.path);
    expect(verifyBackup(first.path).titles).toBe(1);
    expect(verifyBackup(second.path).titles).toBe(2);
    expect(readdirSync(directory)).toHaveLength(2);
  });
  it("captures committed WAL data and restores a standalone writable database", async () => {
    const live = new Database(source);
    try {
      live.pragma("journal_mode = WAL");
      live.exec("INSERT INTO title VALUES (2, 'WAL qatori')");
      const result = await createBackup({ source, directory });
      live.exec("DELETE FROM title WHERE id = 2");
      expect(result.titles).toBe(2);
      expect(readdirSync(directory)).toEqual([result.path.split("/").at(-1)]);
      const restoredPath = join(root, "restored.db");
      copyFileSync(result.path, restoredPath);
      const restored = new Database(restoredPath);
      try {
        expect(restored.pragma("integrity_check", { simple: true })).toBe("ok");
        expect(restored.pragma("journal_mode", { simple: true })).toBe("delete");
        expect(restored.prepare("SELECT name FROM title WHERE id=2").get()).toEqual({ name: "WAL qatori" });
        restored.exec("INSERT INTO title VALUES (3, 'Restored write')");
      } finally { restored.close(); }
      expect(verifyBackup(restoredPath).titles).toBe(3);
      expect(verifyBackup(result.path).titles).toBe(2);
      expect(verifyBackup(source).titles).toBe(1);
    } finally { live.close(); }
  });
  it("rotates legacy and new files, preserving unrelated files and symlinks", async () => {
    const first = await createBackup({ source, directory, now: new Date("2026-12-03") });
    const legacy = join(directory, "sofo-2026-12-01-1200.db");
    copyFileSync(source, legacy);
    writeFileSync(join(directory, "notes.db"), "not a backup");
    const symlink = join(directory, "sofo-2026-12-02-1200.db");
    symlinkSync(source, symlink);
    const second = await createBackup({ source, directory, keep: 1 });
    expect(second.removed).toHaveLength(2);
    expect(existsSync(first.path)).toBe(false);
    expect(existsSync(legacy)).toBe(false);
    expect(existsSync(symlink)).toBe(true);
    expect(readFileSync(join(directory, "notes.db"), "utf8")).toBe("not a backup");
    expect(verifyBackup(second.path).titles).toBe(1);
  });
  it("never deletes the live source or its hard links when stored alongside backups", async () => {
    const namedSource = join(root, "sofo-2026-01-01-0000.db");
    copyFileSync(source, namedSource);
    const alias = join(root, "sofo-2026-01-02-0000.db");
    linkSync(namedSource, alias);
    await createBackup({ source: namedSource, directory: root, keep: 1 });
    expect(verifyBackup(namedSource).titles).toBe(1);
    expect(verifyBackup(alias).titles).toBe(1);
  });
  it("always retains the newest completed snapshot when the clock moves backwards", async () => {
    const old = await createBackup({ source, directory, now: new Date("2027-01-01") });
    const latest = await createBackup({ source, directory, keep: 1, now: new Date("2026-01-01") });
    expect(existsSync(old.path)).toBe(false);
    expect(existsSync(latest.path)).toBe(true);
  });
  it("fails closed on concurrent jobs without touching the current lock", async () => {
    const first = createBackup({ source, directory });
    await expect(createBackup({ source, directory })).rejects.toThrow("Backup lock exists");
    await first;
    expect(existsSync(join(directory, BACKUP_LOCK))).toBe(false);
    expect(readdirSync(directory)).toHaveLength(1);
  });
  it("does not automatically remove a stale or operator-created lock", async () => {
    await createBackup({ source, directory });
    const lock = join(directory, BACKUP_LOCK);
    writeFileSync(lock, "operator lock");
    await expect(createBackup({ source, directory, keep: 1 })).rejects.toThrow("Backup lock exists");
    expect(readFileSync(lock, "utf8")).toBe("operator lock");
    expect(readdirSync(directory)).toHaveLength(2);
  });
  it("preserves old copies and cleans private partial files after failed verification", async () => {
    const good = await createBackup({ source, directory });
    const bad = join(root, "invalid-schema.db");
    const db = new Database(bad);
    db.exec("CREATE TABLE unrelated (id INTEGER)");
    db.close();
    await expect(createBackup({ source: bad, directory, keep: 1 })).rejects.toThrow("no such table");
    expect(readdirSync(directory)).toEqual([good.path.split("/").at(-1)]);
    expect(verifyBackup(good.path).titles).toBe(1);
  });
  it("rejects foreign-key violations without rotating healthy snapshots", async () => {
    const good = await createBackup({ source, directory });
    const db = new Database(source);
    db.pragma("foreign_keys = OFF");
    db.exec("CREATE TABLE child (title_id INTEGER REFERENCES title(id)); INSERT INTO child VALUES (999)");
    db.close();
    await expect(createBackup({ source, directory, keep: 1 })).rejects.toThrow("foreign_key_check failed");
    expect(readdirSync(directory)).toEqual([good.path.split("/").at(-1)]);
  });
  it("cleans the lock and partial file after an unreadable source fails", async () => {
    writeFileSync(source, "not sqlite");
    await expect(createBackup({ source, directory })).rejects.toThrow();
    expect(readdirSync(directory)).toEqual([]);
  });
});

describe("operator CLI exit codes", () => {
  const run = (script: string, args: string[] = [], overrides: Partial<NodeJS.ProcessEnv> = {}) => spawnSync(process.execPath,
    ["--import", "tsx", `scripts/selfhost/${script}.ts`, ...args], {
      cwd: process.cwd(), encoding: "utf8",
      env: { ...process.env, SOFO_SQLITE_PATH: source, SOFO_BACKUP_DIR: directory, SOFO_BACKUP_KEEP: "7", ...overrides },
    });
  it("rejects KEEP=0 before touching a previously completed backup", async () => {
    const good = await createBackup({ source, directory });
    const before = readFileSync(good.path);
    const result = run("backup", [], { SOFO_BACKUP_KEEP: "0" });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("positive integer");
    expect(readFileSync(good.path)).toEqual(before);
    expect(readdirSync(directory)).toHaveLength(1);
  });
  it("two CLI jobs produce distinct verified snapshots", () => {
    expect(run("backup").status).toBe(0);
    expect(run("backup").status).toBe(0);
    const files = readdirSync(directory);
    expect(files).toHaveLength(2);
    for (const file of files) expect(run("verify-backup", [join(directory, file)]).status).toBe(0);
  });
  it("verify rejects missing, corrupt, and absent arguments without creating a database", () => {
    const missing = join(root, "missing.db");
    expect(run("verify-backup", [missing]).status).toBe(1);
    expect(existsSync(missing)).toBe(false);
    expect(run("verify-backup").status).toBe(1);
    writeFileSync(source, "corrupt");
    expect(run("verify-backup", [source]).status).toBe(1);
    expect(readFileSync(source, "utf8")).toBe("corrupt");
  });
});
