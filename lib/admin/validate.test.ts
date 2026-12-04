import { describe, expect, it } from "vitest";
import { parseTmdbInput, posInt, SLUG_RE } from "./validate";

describe("admin validators", () => {
  it("posInt accepts plain positive int4 only", () => {
    expect(posInt("1184918")).toBe(1184918);
    expect(posInt(" 42 ")).toBe(42);
    expect(posInt("0")).toBeNull();
    expect(posInt("-3")).toBeNull();
    expect(posInt("1e5")).toBeNull();
    expect(posInt("3000000000")).toBeNull();
    expect(posInt(null)).toBeNull();
  });
  it("parseTmdbInput reads ids and TMDB URLs", () => {
    expect(parseTmdbInput("94605")).toEqual({ id: 94605 });
    expect(parseTmdbInput("https://www.themoviedb.org/tv/94605-arcane")).toEqual({ id: 94605, type: "tv" });
    expect(parseTmdbInput("legend")).toBeNull();
  });
  it("slug pattern", () => {
    expect(SLUG_RE.test("en-iyi-animasyonlar")).toBe(true);
    expect(SLUG_RE.test("Bad Slug")).toBe(false);
    expect(SLUG_RE.test("-x")).toBe(false);
  });
});

describe("TMDB URL boundaries", () => {
  it.each([
    "https://evilthemoviedb.org/movie/123", "https://themoviedb.org.evil.example/tv/123",
    "https://evil.example/themoviedb.org/movie/123", "https://themoviedb.org@evil.example/movie/123",
    "ftp://themoviedb.org/movie/123", "https://themoviedb.org:444/movie/123",
    "https://user@themoviedb.org/movie/123", "https://themoviedb.org/movie/123abc",
    "https://themoviedb.org/movie/123/credits", "https://themoviedb.org/movie/2147483648",
    "https://themoviedb.org/movie/0", "123 garbage",
  ])("rejects misleading or out-of-range input %s", (input) => {
    expect(parseTmdbInput(input)).toBeNull();
  });
  it("accepts canonical movie/TV links, bare domains, and the int32 boundary", () => {
    expect(parseTmdbInput("themoviedb.org/movie/123-name")).toEqual({ id: 123, type: "movie" });
    expect(parseTmdbInput("https://www.themoviedb.org/tv/123/?language=tr-TR")).toEqual({ id: 123, type: "tv" });
    expect(parseTmdbInput("2147483647")).toEqual({ id: 2147483647 });
  });
});
