/**
 * Admin QA report-queue status filter: the queue mixes open/rechecking work with
 * titles resolved in the last 7 days, so triage needs narrow views without losing
 * the resolved context. Pure helpers — the page keeps fetching one bounded set.
 */
import type { ReportRow } from "./queries";

export const REPORT_FILTERS = ["all", "open", "rechecking", "fixed", "rejected"] as const;
export type ReportFilter = (typeof REPORT_FILTERS)[number];

/** `?status=` value → filter; missing/unknown values fall back to "all" (never 404s). */
export function parseReportFilter(value: string | string[] | undefined): ReportFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw && (REPORT_FILTERS as readonly string[]).includes(raw)) return raw as ReportFilter;
  return "all";
}

/** Row counts per filter, computed from the already-fetched set. */
export function reportStatusCounts(rows: ReportRow[]): Record<ReportFilter, number> {
  const counts: Record<ReportFilter, number> = { all: rows.length, open: 0, rechecking: 0, fixed: 0, rejected: 0 };
  for (const row of rows) counts[row.status] += 1;
  return counts;
}

export function filterReportRows(rows: ReportRow[], filter: ReportFilter): ReportRow[] {
  return filter === "all" ? rows : rows.filter((row) => row.status === filter);
}
