import { describe, expect, it } from "vitest";
import { parseUsQuestion } from "../ask/us-intent";
import { hubFor, intentChips } from "./us-ask";

const hub = (q: string) => hubFor(parseUsQuestion(q))?.href ?? null;

describe("hubFor", () => {
  it("points a list question at the hub that pages through the same list", () => {
    expect(hub("movies on netflix with spanish audio")).toBe("/us/spanish-audio?type=movies&service=netflix");
    expect(hub("free series in spanish")).toBe("/us/free?type=series&audio=spanish");
    expect(hub("free on tubi")).toBe("/us/free?service=tubi");
    expect(hub("turkish series with english subtitles")).toBe("/us/turkish-series?language=english-subtitles");
    expect(hub("turkish movies")).toBe("/us/turkish-series?type=movies");
  });

  it("no hub when the hub can't apply every condition", () => {
    expect(hub("action movies in spanish")).toBeNull(); // genre
    expect(hub("free movies in french")).toBeNull(); // free hub has Spanish audio only
    expect(hub("series with english subtitles")).toBeNull();
  });
});

describe("intentChips", () => {
  it("names every understood condition", () => {
    expect(intentChips(parseUsQuestion("Is Encanto on Disney+ in Spanish?"), (s) => (s === "disney-plus" ? "Disney+" : s))).toEqual(["“encanto”", "On Disney+", "Spanish audio"]);
    expect(intentChips(parseUsQuestion("free turkish comedy series"), (s) => s)).toEqual(["Series", "Comedy", "Turkish originals", "Free"]);
  });
});
