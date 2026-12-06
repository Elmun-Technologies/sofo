/**
 * data/public-domain/us.csv — the reviewed list behind the public-domain layer (US edition).
 * Built by `pnpm pd:build` (Wikidata + Internet Archive), read by the ingest. Pure CSV I/O.
 */
import type { PdStatus } from "./us-rule";

export type PdRow = {
  tmdbId: number | null;
  wikidataId: string;
  iaIdentifier: string;
  /** Earliest publication date, YYYY-MM-DD */
  published: string;
  /** Date the US term ended, YYYY-MM-DD */
  pdSince: string;
  status: PdStatus;
  reason: string;
  runtimeMin: number | null;
  sound: string | null;
  name: string | null;
  /** When the archive copy was last checked, ISO date */
  checkedAt: string;
};

export const PD_COLUMNS = ["tmdb_id", "wikidata_id", "ia_identifier", "published", "pd_since", "status", "reason", "runtime_min", "sound", "name", "checked_at"] as const;

const quote = (v: string | number | null) => {
  if (v === null) return "";
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function serializePdCsv(rows: PdRow[], header: string[] = []): string {
  const lines = header.map((h) => `# ${h}`);
  lines.push(PD_COLUMNS.join(","));
  for (const r of rows) {
    lines.push([r.tmdbId, r.wikidataId, r.iaIdentifier, r.published, r.pdSince, r.status, r.reason, r.runtimeMin, r.sound, r.name, r.checkedAt].map(quote).join(","));
  }
  return `${lines.join("\n")}\n`;
}

/** RFC 4180 fields; `#` comment lines and blank lines are skipped. */
function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!;
    if (inQuotes) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') inQuotes = false;
      else cur += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out;
}

const STATUSES: readonly PdStatus[] = ["playable", "upcoming", "excluded"];

export function parsePdCsv(text: string): PdRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
  const [head, ...body] = lines;
  if (head !== PD_COLUMNS.join(",")) throw new Error("public-domain CSV: unexpected header");
  return body.map((line, i) => {
    const f = splitCsvLine(line);
    if (f.length !== PD_COLUMNS.length) throw new Error(`public-domain CSV line ${i + 2}: ${f.length} fields`);
    const [tmdb, wikidataId, ia, published, pdSince, status, reason, runtime, sound, name, checkedAt] = f as string[] as [string, string, string, string, string, string, string, string, string, string, string];
    if (!STATUSES.includes(status as PdStatus)) throw new Error(`public-domain CSV line ${i + 2}: status ${status}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(published) || !/^\d{4}-\d{2}-\d{2}$/.test(pdSince)) throw new Error(`public-domain CSV line ${i + 2}: bad date`);
    return {
      tmdbId: tmdb ? Number(tmdb) : null,
      wikidataId,
      iaIdentifier: ia,
      published,
      pdSince,
      status: status as PdStatus,
      reason,
      runtimeMin: runtime ? Number(runtime) : null,
      sound: sound || null,
      name: name || null,
      checkedAt,
    };
  });
}
