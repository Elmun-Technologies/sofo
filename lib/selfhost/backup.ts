/** Node-only SQLite backup operations. Never import this module from a Worker route. */
import { randomUUID } from "node:crypto";
import { closeSync, fstatSync, linkSync, lstatSync, mkdirSync, openSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import Database from "better-sqlite3";

const BACKUP_NAME = /^sofo-\d{4}-\d{2}-\d{2}-(?:\d{4}|\d{9}-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.db$/;
export const BACKUP_LOCK = ".sofo-backup.lock";

export function parseBackupKeep(raw: string | undefined): number {
  if (raw === undefined) return 7;
  const text = raw.trim();
  const keep = Number(text);
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(keep) || keep < 1) {
    throw new Error("SOFO_BACKUP_KEEP must be a positive integer (at least 1)");
  }
  return keep;
}

/** Read-only integrity and foreign-key checks, plus the title count as a Sofo sanity check. */
export function verifyBackup(path: string): { titles: number; bytes: number } {
  const db = new Database(path, { readonly: true, fileMustExist: true });
  try {
    const integrity = db.pragma("integrity_check", { simple: true });
    if (integrity !== "ok") throw new Error(`integrity_check failed for ${path}: ${String(integrity)}`);
    const violations = db.pragma("foreign_key_check") as unknown[];
    if (violations.length) throw new Error(`foreign_key_check failed for ${path}: ${violations.length} violation(s)`);
    const titles = (db.prepare("SELECT count(*) AS n FROM title").get() as { n: number }).n;
    return { titles, bytes: statSync(path).size };
  } finally {
    db.close();
  }
}

export type BackupOptions = { source: string; directory?: string; keep?: number; now?: Date };
export type BackupResult = { path: string; titles: number; bytes: number; removed: string[] };

/**
 * Consistent online backup → private staging file → verification → atomic, no-overwrite publication.
 * A per-directory exclusive lock serializes rotation. Stale locks require an operator check, not a TTL.
 */
export async function createBackup(options: BackupOptions): Promise<BackupResult> {
  const keep = parseBackupKeep(options.keep === undefined ? undefined : String(options.keep));
  if (!options.source.trim() || options.source === ":memory:") throw new Error("A SQLite source file is required");
  if (options.directory !== undefined && !options.directory.trim()) throw new Error("SOFO_BACKUP_DIR must not be empty");
  const source = resolve(options.source);
  const sourceInfo = statSync(source); // Fail before creating directories if the source is missing.
  if (!sourceInfo.isFile()) throw new Error("SQLite source must be a regular file");
  const directory = resolve(options.directory ?? join(dirname(source), "backups"));
  mkdirSync(directory, { recursive: true, mode: 0o700 });

  const lockPath = join(directory, BACKUP_LOCK);
  let lock: number;
  try {
    lock = openSync(lockPath, "wx", 0o600);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error(`Backup lock exists: ${lockPath}. Check for a running job; remove a stale lock only after confirming no backup is running.`);
    }
    throw error;
  }
  const lockInfo = fstatSync(lock);
  let staging: string | undefined;
  try {
    writeFileSync(lock, JSON.stringify({ pid: process.pid, hostname: hostname(), startedAt: new Date().toISOString() }));
    const stamp = (options.now ?? new Date()).toISOString().slice(0, 23).replace("T", "-").replace(/[:.]/g, "");
    const name = `sofo-${stamp}-${randomUUID()}.db`;
    const target = join(directory, name);
    const partial = join(directory, `.${name}.partial`);
    // Reserve the staging path exclusively; never truncate a pre-existing file.
    closeSync(openSync(partial, "wx", 0o600));
    staging = partial;

    const src = new Database(source, { readonly: true, fileMustExist: true });
    try {
      await src.backup(staging);
    } finally {
      src.close();
    }
    // Only the private copy is changed. Published snapshots are standalone files, not WAL trios.
    const copy = new Database(staging, { fileMustExist: true });
    try {
      copy.pragma("journal_mode = DELETE");
    } finally {
      copy.close();
    }
    const verified = verifyBackup(staging);
    // Same-directory hard link publishes atomically and fails if target already exists (unlike rename).
    linkSync(staging, target);
    unlinkSync(staging);

    const previous = readdirSync(directory).flatMap((file) => {
      if (!BACKUP_NAME.test(file) || file === name) return [];
      const path = join(directory, file);
      const info = lstatSync(path);
      // Do not follow symlinks or rotate the live DB, including any hard-linked aliases of it.
      if (!info.isFile() || (info.dev === sourceInfo.dev && info.ino === sourceInfo.ino)) return [];
      return [file];
    }).sort().reverse();
    const removed: string[] = [];
    // Always retain the newly verified copy, even if the system clock moved backwards.
    for (const old of previous.slice(keep - 1)) {
      unlinkSync(join(directory, old));
      removed.push(old);
    }
    return { path: target, ...verified, removed };
  } finally {
    try {
      if (staging) {
        for (const suffix of ["", "-wal", "-shm", "-journal"]) rmSync(staging + suffix, { force: true });
      }
    } finally {
      closeSync(lock);
      try {
        const current = lstatSync(lockPath);
        // Never unlink a replacement lock created by an operator/another process.
        if (current.dev === lockInfo.dev && current.ino === lockInfo.ino) unlinkSync(lockPath);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }
    }
  }
}

export function backupSummary(result: Pick<BackupResult, "path" | "bytes" | "titles">): string {
  return `${basename(result.path)} ok (${(result.bytes / 1024 / 1024).toFixed(1)} MB, ${result.titles} titles)`;
}
