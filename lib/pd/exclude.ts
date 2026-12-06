/**
 * Editorial exclusions for the public-domain list (data/public-domain/exclude.txt): one Wikidata id (Q…)
 * or Internet Archive identifier per line, `#` starts a comment. Used for complaints and doubtful copies
 * (e.g. a restoration with a later, still-protected score).
 */
export function parseExcludeList(text: string): Set<string> {
  const ids = new Set<string>();
  for (const line of text.split(/\r?\n/)) {
    const id = line.replace(/#.*/, "").trim();
    if (id) ids.add(id);
  }
  return ids;
}

export const isExcluded = (ids: Set<string>, row: { wikidataId: string; iaIdentifier: string }) => ids.has(row.wikidataId) || ids.has(row.iaIdentifier);
