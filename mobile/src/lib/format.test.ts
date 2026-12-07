import { describe, expect, it } from "vitest";
import { ago, changeWords, checkedLabel, daysUntil, langName, offerLabel, price, runtime, shareHost } from "./format";

describe("format", () => {
  it("checked label: never pretends a date when there is none", () => {
    expect(checkedLabel(null)).toBe("Not checked yet");
    const now = new Date(2026, 11, 7, 18, 0);
    expect(checkedLabel(new Date(2026, 11, 7, 6, 5).toISOString(), now)).toBe("Checked today 06:05");
    expect(checkedLabel(new Date(2026, 10, 30, 9, 0).toISOString(), now)).toBe("Checked 30 Nov");
  });

  it("relative times", () => {
    const now = Date.parse("2026-12-07T12:00:00Z");
    expect(ago("2026-12-07T11:59:50Z", now)).toBe("1 min ago");
    expect(ago("2026-12-07T09:00:00Z", now)).toBe("3 h ago");
    expect(ago("2026-12-06T12:00:00Z", now)).toBe("yesterday");
    expect(ago("2026-12-04T12:00:00Z", now)).toBe("3 days ago");
    expect(daysUntil("2026-12-10T12:00:00Z", now)).toBe(3);
  });

  it("prices only when the service gives one; runtime; offer and language names", () => {
    expect(price(null, "TRY")).toBeNull();
    expect(price(49.9, "TRY")).toBe("₺49.90");
    expect(price(3.99, "USD")).toBe("$3.99");
    expect(price(5, "EUR")).toBe("EUR 5.00");
    expect(runtime(null)).toBeNull();
    expect(runtime(45)).toBe("45 min");
    expect(runtime(102)).toBe("1 h 42 min");
    expect(offerLabel("ads")).toBe("Free with ads");
    expect(offerLabel("addon")).toBe("addon");
    expect(langName("es")).toBe("Spanish");
    expect(langName("xx")).toBe("XX");
  });

  it("change words: a dropped language is 'no longer listed', never 'not available'", () => {
    expect(changeWords("added", "Netflix", "Türkçe dublaj")).toBe("New on Netflix");
    expect(changeWords("audio_added", "Netflix", "Türkçe dublaj")).toBe("Türkçe dublaj added on Netflix");
    expect(changeWords("audio_removed", "Hulu", "Spanish audio")).toBe("Spanish audio no longer listed on Hulu");
    for (const k of ["added", "audio_added", "subtitle_added", "leaving_announced", "removed", "price_change", "quality_change", "audio_removed", "subtitle_removed", "other"])
      expect(changeWords(k, "S", "L")).not.toMatch(/not available/i);
  });

  it("share host: the brand host, or 'sofo' for a long preview host or a bad URL", () => {
    expect(shareHost("https://www.sofo.tv/tr/dizi/arcane?utm_source=app")).toBe("sofo.tv");
    expect(shareHost("https://site-ba9127d751304bfab1b5d5927e2fbb88.freebuff.page/tr")).toBe("sofo");
    expect(shareHost("not a url")).toBe("sofo");
  });
});
