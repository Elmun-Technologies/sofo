import { describe, expect, it } from "vitest";
import { parsePdCsv, serializePdCsv, type PdRow } from "./dataset";

const row: PdRow = {
  tmdbId: 653, wikidataId: "Q151895", iaIdentifier: "nosferatu", published: "1922-03-04", pdSince: "2018-01-01",
  status: "playable", reason: "published 1922: US public domain", runtimeMin: 94, sound: "silent",
  name: 'Nosferatu, "A Symphony of Horror"', checkedAt: "2026-12-06",
};

describe("public-domain CSV", () => {
  it("round-trips quoted fields and skips comments", () => {
    const text = serializePdCsv([row, { ...row, tmdbId: null, runtimeMin: null, sound: null, name: null, status: "excluded" }], ["source: Wikidata"]);
    expect(text.startsWith("# source: Wikidata\n")).toBe(true);
    const back = parsePdCsv(text);
    expect(back[0]).toEqual(row);
    expect(back[1]).toMatchObject({ tmdbId: null, runtimeMin: null, sound: null, name: null, status: "excluded" });
  });

  it("rejects malformed files", () => {
    expect(() => parsePdCsv("a,b\n")).toThrow(/header/);
    const bad = serializePdCsv([row]).replace("playable", "maybe");
    expect(() => parsePdCsv(bad)).toThrow(/status/);
  });
});
