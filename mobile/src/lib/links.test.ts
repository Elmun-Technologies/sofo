import { describe, expect, it } from "vitest";
import { appPathFor, linkEdition } from "./links";

describe("web links → app routes", () => {
  it("title pages keep their edition (slugs are per edition)", () => {
    expect(appPathFor("https://sofo.tv/tr/film/vahsi-robot")).toBe("/title/movie/vahsi-robot?edition=tr");
    expect(appPathFor("https://sofo.tv/tr/dizi/arcane/")).toBe("/title/tv/arcane?edition=tr");
    expect(appPathFor("https://sofo.tv/tr/dizi/arcane/sezon-2")).toBe("/title/tv/arcane?edition=tr");
    expect(appPathFor("https://sofo.tv/us/movie/the-wild-robot?utm_source=x")).toBe("/title/movie/the-wild-robot?edition=us");
    expect(appPathFor("/us/tv/wednesday")).toBe("/title/tv/wednesday?edition=us");
  });

  it("hubs, search and lists open the matching screen", () => {
    expect(appPathFor("https://sofo.tv/tr/turkce-dublaj")).toBe("/dub");
    expect(appPathFor("https://sofo.tv/us/spanish-audio")).toBe("/dub");
    expect(appPathFor("https://sofo.tv/us/new-and-leaving")).toBe("/changes");
    expect(appPathFor("https://sofo.tv/tr/diziler")).toBe("/browse?type=tv");
    expect(appPathFor("https://sofo.tv/tr/ara?q=arcane%20t%C3%BCrk%C3%A7e%20dublaj")).toBe("/ask?q=arcane%20t%C3%BCrk%C3%A7e%20dublaj");
  });

  it("app routes and sofo:// links pass through with known params only", () => {
    expect(appPathFor("sofo://title/movie/dune?edition=us&evil=1")).toBe("/title/movie/dune?edition=us");
    expect(appPathFor("/title/tv/arcane?edition=tr")).toBe("/title/tv/arcane?edition=tr");
    expect(appPathFor("exp://192.168.1.5:8081/--/title/tv/arcane")).toBe("/title/tv/arcane");
    expect(appPathFor("sofo://")).toBe("/");
    expect(appPathFor("/alerts")).toBe("/alerts");
  });

  it("anything else opens home, never a guessed screen", () => {
    expect(appPathFor("https://sofo.tv/tr/film/Bad Slug!")).toBe("/");
    expect(appPathFor("https://sofo.tv/tr/hakkinda")).toBe("/");
    expect(appPathFor("https://sofo.tv/tr/film")).toBe("/");
    expect(appPathFor("/title/movie/../../admin")).toBe("/");
    expect(appPathFor("javascript:alert(1)")).toBe("/");
    expect(appPathFor("")).toBe("/");
  });

  it("edition param", () => {
    expect(linkEdition("us")).toBe("us");
    expect(linkEdition("fr")).toBeNull();
    expect(linkEdition(["us"])).toBeNull();
  });
});
