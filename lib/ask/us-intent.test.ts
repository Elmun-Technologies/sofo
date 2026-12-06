import { describe, expect, it } from "vitest";
import { askLanguageLabel, parseUsQuestion } from "./us-intent";

describe("parseUsQuestion", () => {
  it("reads a title, a service after 'on' and 'in Spanish'", () => {
    expect(parseUsQuestion("Is Encanto on Disney+ in Spanish?")).toEqual({
      match: "encanto", service: "disney-plus", language: { lang: "es", kind: "audio" }, free: false, turkish: false,
    });
  });

  it("Turkish series with English subtitles: Turkish originals, type, subtitle language, no title", () => {
    expect(parseUsQuestion("turkish series with english subtitles")).toEqual({
      match: "", type: "tv", language: { lang: "en", kind: "subtitle" }, free: false, turkish: true,
    });
  });

  it("Spanish phrasing: novelas turcas en español, doblaje latino", () => {
    expect(parseUsQuestion("novelas turcas en español")).toMatchObject({ match: "", type: "tv", turkish: true, language: { lang: "es", kind: "audio" } });
    expect(parseUsQuestion("coco doblaje latino")).toMatchObject({ match: "coco", language: { lang: "es", kind: "audio" } });
    expect(parseUsQuestion("dónde ver Encanto en español")).toMatchObject({ match: "encanto", language: { lang: "es", kind: "audio" } });
  });

  it("kind before the language, with glue words in between", () => {
    expect(parseUsQuestion("arcane with subtitles in spanish")).toMatchObject({ match: "arcane", language: { lang: "es", kind: "subtitle" } });
    expect(parseUsQuestion("subtitulos en ingles the wild robot")).toMatchObject({ match: "wild robot", language: { lang: "en", kind: "subtitle" } });
  });

  it("Turkish dub / Turkish subtitles are languages, not Turkish originals", () => {
    expect(parseUsQuestion("arcane turkish dub")).toMatchObject({ match: "arcane", turkish: false, language: { lang: "tr", kind: "audio" } });
    expect(parseUsQuestion("dune turkish subtitles")).toMatchObject({ match: "dune", turkish: false, language: { lang: "tr", kind: "subtitle" } });
  });

  it("multi-word services win over the type word 'tv'", () => {
    expect(parseUsQuestion("free movies on pluto tv")).toEqual({ match: "", type: "movie", service: "pluto-tv", free: true, turkish: false });
    expect(parseUsQuestion("severance apple tv")).toMatchObject({ match: "severance", service: "apple-tv" });
    expect(parseUsQuestion("the roku channel free with ads")).toMatchObject({ match: "", service: "roku-channel", free: true });
  });

  it("common words are a service only after 'on': Mad Max stays a title", () => {
    expect(parseUsQuestion("mad max")).toEqual({ match: "mad max", free: false, turkish: false });
    expect(parseUsQuestion("mad max on max")).toMatchObject({ match: "mad max", service: "hbo-max" });
    expect(parseUsQuestion("prime suspect")).toEqual({ match: "prime suspect", free: false, turkish: false });
    expect(parseUsQuestion("where to watch moana 2 on prime")).toMatchObject({ match: "moana 2", service: "prime-video" });
  });

  it("lone 'dubbed' means an English dub, 'doblada' Spanish audio, lone 'subtitles' English subtitles", () => {
    expect(parseUsQuestion("demon slayer dubbed")).toMatchObject({ match: "demon slayer", language: { lang: "en", kind: "audio" } });
    expect(parseUsQuestion("encanto doblada")).toMatchObject({ match: "encanto", language: { lang: "es", kind: "audio" } });
    expect(parseUsQuestion("is arcane dubbed in spanish")).toMatchObject({ match: "arcane", language: { lang: "es", kind: "audio" } });
    expect(parseUsQuestion("spirited away with subtitles")).toMatchObject({ match: "spirited away", language: { lang: "en", kind: "subtitle" } });
  });

  it("question words and glue at the ends are dropped, titles inside stay whole", () => {
    expect(parseUsQuestion("where can I stream Singin in the Rain").match).toBe("singin in the rain");
    expect(parseUsQuestion("can i watch inside out 2 for free").match).toBe("inside out 2");
    expect(parseUsQuestion("best comedies on hulu").match).toBe("");
    expect(parseUsQuestion("the lord of the rings").match).toBe("lord of the rings");
    expect(parseUsQuestion("Free Guy")).toMatchObject({ match: "guy", free: true }); // the page retries the full text
  });

  it("genres: one or two words, Spanish too; Turkish dramas are Turkish series", () => {
    expect(parseUsQuestion("action movies in spanish")).toEqual({
      match: "", type: "movie", genre: { label: "Action", names: ["Action", "Action & Adventure"] }, language: { lang: "es", kind: "audio" }, free: false, turkish: false,
    });
    expect(parseUsQuestion("free sci-fi series")).toMatchObject({ match: "", type: "tv", free: true, genre: { label: "Sci-fi" } });
    expect(parseUsQuestion("peliculas de terror en espanol")).toMatchObject({ match: "", type: "movie", genre: { label: "Horror" }, language: { lang: "es", kind: "audio" } });
    expect(parseUsQuestion("turkish dramas")).toEqual({ match: "", type: "tv", free: false, turkish: true });
  });

  it("labels", () => {
    expect(askLanguageLabel({ lang: "es", kind: "audio" })).toBe("Spanish audio");
    expect(askLanguageLabel({ lang: "en", kind: "subtitle" })).toBe("English subtitles");
  });
});
