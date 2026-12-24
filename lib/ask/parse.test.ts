import { describe, expect, it } from "vitest";
import { describeAsk, parseAsk, withoutKey } from "./parse";

const services = ["netflix", "prime-video", "disney-plus", "hbo-max", "crunchyroll"];
const ask = (q: string, contentLang = "tr") => parseAsk(q, { contentLang, services, now: new Date("2026-12-24T00:00:00Z") });
const names = (q: string) => ask(q).genres.map((x) => x.name);

describe("parseAsk", () => {
  it.each([
    ["Netflix'te türkçe dublaj komedi filmi", { type: "movie", service: "netflix", audio: { lang: "tr", kind: "audio" }, ignored: [] }],
    ["çocuklarla izleyebileceğimiz 90 dakikadan kısa animasyon", { kids: true, animation: true, maxRuntime: 90, ignored: [] }],
    ["a scary movie on Prime Video under 2 hours", { type: "movie", service: "prime-video", maxRuntime: 120, ignored: [] }],
    ["Disney+ üzerinde aile filmi", { type: "movie", kids: true, service: "disney-plus", ignored: [] }],
    ["kore dizisi türkçe altyazılı", { type: "tv", originalLang: "ko", audio: { lang: "tr", kind: "subtitle" }, ignored: [] }],
    ["Korean series with English subtitles", { type: "tv", originalLang: "ko", audio: { lang: "en", kind: "subtitle" }, ignored: [] }],
    ["Spanish movie", { type: "movie", originalLang: "es", audio: undefined }],
    ["movies in Spanish", { type: "movie", audio: { lang: "es", kind: "audio" }, originalLang: undefined }],
    ["Türk dizisi", { type: "tv", originalLang: "tr", audio: undefined, ignored: [] }],
    ["türkçe film", { type: "movie", audio: { lang: "tr", kind: "audio" }, ignored: [] }],
    ["2015 sonrası en iyi bilim kurgu", { fromYear: 2015, toYear: undefined, sort: "top", ignored: [] }],
    ["90'lardan aksiyon", { fromYear: 1990, toYear: 1999, ignored: [] }],
    ["best sci-fi of the 2010s", { fromYear: 2010, toYear: 2019, sort: "top", ignored: [] }],
    ["2024 filmleri", { fromYear: 2024, toYear: 2024, type: "movie", ignored: [] }],
    ["1,5 saat komedi", { maxRuntime: 90, ignored: [] }],
    ["Dark gibi dizi", { like: "dark", type: "tv", ignored: [] }],
    ["something like Stranger Things on Netflix", { like: "stranger things", service: "netflix", ignored: [] }],
    ["ücretsiz belgesel", { free: true, ignored: [] }],
    ["dublajlı anime", { anime: true, audio: { lang: "tr", kind: "audio" }, ignored: [] }],
  ])("%s", (q, expected) => {
    const blank = { audio: undefined, originalLang: undefined, toYear: undefined };
    expect({ ...blank, ...ask(q) }).toMatchObject(expected);
  });

  it("reads genres in both languages and keeps a romantic comedy as one", () => {
    expect(names("komik ve romantik bir film")).toEqual(["Comedy", "Romance"]);
    expect(names("a rom-com")).toEqual(["Romantic comedy"]);
    expect(names("uzay macerası")).toEqual(["Sci-fi", "Adventure"]);
  });

  it("excludes a genre that is refused", () => {
    expect(ask("korku olmasın gerilim filmi")).toMatchObject({ genres: [{ name: "Thriller" }], without: [{ name: "Horror" }] });
    expect(ask("thriller but not scary")).toMatchObject({ genres: [{ name: "Thriller" }], without: [{ name: "Horror" }] });
  });

  it("uses the edition language for a plain 'dub'", () => {
    expect(ask("dubbed anime", "en").audio).toEqual({ lang: "en", kind: "audio" });
  });

  it("reports words it does not know instead of guessing", () => {
    const i = ask("zebra blorp filmi");
    expect(i.ignored).toEqual(["zebra", "blorp"]);
    expect(describeAsk(i, (s) => s)).toEqual([{ key: "type", label: "Movies" }]);
  });

  it("survives empty, long and hostile input", () => {
    expect(ask("").ignored).toEqual([]);
    expect(ask("(((.*+?^${}|[\\]".repeat(50))).toMatchObject({ genres: [] });
    const t = performance.now();
    ask("like ".repeat(5000));
    ask("a ".repeat(5000));
    expect(performance.now() - t).toBeLessThan(200);
  });

  it("describes and drops filters", () => {
    const i = ask("Netflix'te 2015 sonrası komedi");
    expect(describeAsk(i, () => "Netflix").map((x) => x.label)).toEqual(["Comedy", "On Netflix", "Since 2015"]);
    expect(withoutKey(i, "years")).toMatchObject({ fromYear: undefined, service: "netflix" });
  });
});
