/**
 * "Something wrong?" reports → re-check within 24 h (PRD acceptance 9). The daily refresh reads open reports
 * for the region: a report whose title was checked after it was filed (the catalogue crawl covered it) needs no
 * request; the others are re-checked one title at a time (/shows/{id}, 1 request each), oldest report first.
 * Re-checked reports move to `rechecking` for the admin queue (/admin/qa), which marks them fixed or rejected.
 */
export type OpenReport = {
  reportId: number;
  titleId: number;
  tmdbId: number;
  type: "movie" | "tv";
  createdAt: Date;
  /** Newest check of the title's offers in the region's country (null = never checked there). */
  checkedAt: Date | null;
};

export type ReportRecheck = { titleId: number; tmdbId: number; type: "movie" | "tv"; reportIds: number[] };

export function planReportRechecks(reports: OpenReport[], limit: number): { fetch: ReportRecheck[]; covered: number[] } {
  const covered: number[] = [];
  const byTitle = new Map<number, ReportRecheck>();
  const oldest = new Map<number, number>();
  for (const r of [...reports].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.reportId - b.reportId)) {
    if (r.checkedAt && r.checkedAt > r.createdAt) {
      covered.push(r.reportId);
      continue;
    }
    const cur = byTitle.get(r.titleId);
    if (cur) cur.reportIds.push(r.reportId);
    else {
      byTitle.set(r.titleId, { titleId: r.titleId, tmdbId: r.tmdbId, type: r.type, reportIds: [r.reportId] });
      oldest.set(r.titleId, r.createdAt.getTime());
    }
  }
  const fetch = [...byTitle.values()]
    .sort((a, b) => oldest.get(a.titleId)! - oldest.get(b.titleId)! || a.titleId - b.titleId)
    .slice(0, Math.max(0, limit));
  return { fetch, covered };
}
