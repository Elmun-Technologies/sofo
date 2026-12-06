import { describe, expect, it } from "vitest";
import { parsePdCandidates, pdCandidatesQuery } from "./wikidata";

describe("Wikidata public-domain candidates", () => {
  it("query caps the publication year", () => {
    expect(pdCandidatesQuery(1931)).toContain("<= 1931");
  });

  it("parses bindings and drops unusable rows", () => {
    const rows = parsePdCandidates({
      results: {
        bindings: [
          { film: { value: "http://www.wikidata.org/entity/Q151895" }, d: { value: "1922-03-04T00:00:00Z" }, ia1: { value: "nosferatu" }, tmdb1: { value: "653" }, imdb1: { value: "tt0013442" }, name: { value: "Nosferatu" } },
          { film: { value: "http://www.wikidata.org/entity/Q2" }, d: { value: "1925-01-01T00:00:00Z" }, ia1: { value: "bad id/../x" } },
          { film: { value: "http://www.wikidata.org/entity/Q3" }, ia1: { value: "nodate" } },
        ],
      },
    });
    expect(rows).toEqual([{ wikidataId: "Q151895", name: "Nosferatu", published: "1922-03-04", publishedYear: 1922, iaIdentifier: "nosferatu", tmdbId: 653, imdbId: "tt0013442" }]);
    expect(() => parsePdCandidates({})).toThrow();
  });
});
