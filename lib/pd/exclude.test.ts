import { describe, expect, it } from "vitest";
import { isExcluded, parseExcludeList } from "./exclude";

describe("parseExcludeList", () => {
  it("reads ids, skips comments and blank lines", () => {
    const ids = parseExcludeList("# header\nQ123  # complaint 2026-12\n\n  some_ia_item \r\n#Q999\n");
    expect([...ids]).toEqual(["Q123", "some_ia_item"]);
  });
  it("matches by Wikidata id or archive identifier", () => {
    const ids = parseExcludeList("Q1\nfoo");
    expect(isExcluded(ids, { wikidataId: "Q1", iaIdentifier: "x" })).toBe(true);
    expect(isExcluded(ids, { wikidataId: "Q2", iaIdentifier: "foo" })).toBe(true);
    expect(isExcluded(ids, { wikidataId: "Q2", iaIdentifier: "bar" })).toBe(false);
  });
});
