import { describe, expect, it } from "vitest";
import { classifyPd, isUsPublicDomain, parseIaMetadata, parseRuntime, usPdCutoffYear, usPdSince, type IaItem } from "./us-rule";

const ia = (over: Partial<IaItem> = {}): IaItem => ({
  identifier: "x", exists: true, mediatype: "movies", dark: false, restricted: false, hasVideo: true,
  runtimeMin: 80, sound: "sound", licenseUrl: null, title: "X", ...over,
});

describe("US public-domain rule", () => {
  it("95 years to the end of the calendar year", () => {
    expect(usPdSince(1930).toISOString().slice(0, 10)).toBe("2026-01-01");
    expect(usPdSince(1931).toISOString().slice(0, 10)).toBe("2027-01-01");
    expect(usPdCutoffYear(new Date("2026-12-31T23:59:59Z"))).toBe(1930);
    expect(usPdCutoffYear(new Date("2027-01-01T00:00:00Z"))).toBe(1931);
    expect(isUsPublicDomain(1931, new Date("2026-12-06T00:00:00Z"))).toBe(false);
  });

  it("classifies archive copies conservatively", () => {
    const now = new Date("2026-12-06T00:00:00Z");
    expect(classifyPd(1930, ia(), now).status).toBe("playable");
    expect(classifyPd(1931, ia(), now)).toEqual({ status: "upcoming", reason: "enters the US public domain on 2027-01-01" });
    expect(classifyPd(1931, ia(), new Date("2027-01-01T00:00:00Z")).status).toBe("playable");
    expect(classifyPd(1922, ia({ sound: "sound" }), now).status).toBe("excluded");
    expect(classifyPd(1922, ia({ sound: "silent" }), now).status).toBe("playable");
    expect(classifyPd(1922, ia({ sound: null }), now).status).toBe("playable");
    expect(classifyPd(1925, ia({ hasVideo: false }), now).status).toBe("excluded");
    expect(classifyPd(1925, ia({ restricted: true }), now).status).toBe("excluded");
    expect(classifyPd(1925, ia({ mediatype: "texts" }), now).status).toBe("excluded");
    expect(classifyPd(1925, ia({ exists: false }), now).status).toBe("excluded");
  });
});

describe("parseIaMetadata", () => {
  it("reads the fields we rely on", () => {
    const item = parseIaMetadata("TheApacheKidsEscape", {
      metadata: { mediatype: "movies", title: "The Apache Kid's Escape", runtime: "45:10", sound: "sound", licenseurl: "http://creativecommons.org/publicdomain/mark/1.0/" },
      files: [{ format: "Thumbnail" }, { format: "MPEG4" }],
    });
    expect(item).toMatchObject({ exists: true, mediatype: "movies", hasVideo: true, runtimeMin: 45, sound: "sound" });
    expect(parseIaMetadata("gone", {}).exists).toBe(false);
    expect(parseIaMetadata("dark", { is_dark: true }).dark).toBe(true);
    expect(parseIaMetadata("r", { metadata: { mediatype: "movies", "access-restricted-item": "true" }, files: [] }).restricted).toBe(true);
  });

  it("parses runtimes", () => {
    expect(parseRuntime("1:12:03")).toBe(72);
    expect(parseRuntime("86 minutes")).toBe(86);
    expect(parseRuntime("00:59:30")).toBe(60);
    expect(parseRuntime("about an hour")).toBeNull();
  });
});
