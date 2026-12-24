import { describe, expect, it } from "vitest";
import { editionRewrites, getEdition, liveEditions, paths } from "./editions";

describe("EN edition", () => {
  it("is live with English paths", () => {
    const en = getEdition("en")!;
    expect(en.country).toBe("US");
    expect(paths.title(en, "movie", "coco")).toBe("/en/movie/coco");
    expect(paths.title(en, "tv", "arcane")).toBe("/en/tv/arcane");
    expect(paths.season(en, "arcane", 2)).toBe("/en/tv/arcane/season-2");
    expect(paths.franchise(en, "toy-story")).toBe("/en/watch-order/toy-story");
  });

  it("rewrites localized paths onto the app folders and redirects the folder paths", () => {
    const { rewrites, redirects } = editionRewrites();
    expect(rewrites).toContainEqual({ source: "/en/movie/:path*", destination: "/en/film/:path*" });
    expect(rewrites).toContainEqual({ source: "/en/search", destination: "/en/ara" });
    expect(rewrites).toContainEqual({ source: "/en/english-dub/:path*", destination: "/en/turkce-dublaj/:path*" });
    expect(redirects).toContainEqual({ source: "/en/dizi/:path*", destination: "/en/tv/:path*" });
    // Same word in both editions: no rewrite, no redirect loop.
    expect(rewrites.some((r) => r.source.startsWith("/en/anime"))).toBe(false);
    // TR is the folder edition: never rewritten.
    expect(rewrites.some((r) => r.source.startsWith("/tr/"))).toBe(false);
    // No redirect points at its own source.
    for (const r of redirects) expect(r.source).not.toBe(r.destination);
  });
});

describe("switchable editions", () => {
  const all = liveEditions("fr, DE,es,xx");

  it("opens only known codes", () => {
    expect(Object.keys(liveEditions(undefined))).toEqual(["tr", "en"]);
    expect(Object.keys(all)).toEqual(["tr", "en", "fr", "de", "es"]);
  });

  it("gives every page one address: no local path hides another page's folder", () => {
    const { rewrites, redirects } = editionRewrites(all);
    const sources = new Set(rewrites.map((r) => r.source));
    expect(sources.size).toBe(rewrites.length);
    for (const r of redirects) expect(sources.has(r.source)).toBe(false);
    for (const e of Object.values(all)) {
      const routes = Object.entries(e.routes).filter(([k]) => k !== "collections").map(([, v]) => v);
      expect(new Set(routes).size).toBe(routes.length);
      for (const s of e.coreServices) expect(routes).not.toContain(`/${e.code}/${s}`);
    }
  });
});
