import { describe, expect, it, vi } from "vitest";
import { memoryStorage } from "./test-storage";

vi.mock("@react-native-async-storage/async-storage", () => ({ default: memoryStorage() }));
const { parsePrefs } = await import("./prefs");

describe("prefs on the device", () => {
  it("missing, broken or foreign values fall back to the defaults", () => {
    const d = parsePrefs(null);
    expect(d).toMatchObject({ onboarded: false, edition: "tr", services: [], lens: true, saved: [], alerts: true, alertsSeenAt: null, notify: false });
    expect(parsePrefs("{oops")).toEqual(d);
    expect(parsePrefs("42")).toEqual(d);
  });

  it("keeps only valid service slugs and title ids, unique and capped", () => {
    const p = parsePrefs(
      JSON.stringify({
        onboarded: true,
        edition: "us",
        services: ["netflix", "Bad Slug", "<script>", 7, "hulu"],
        saved: [5, 5, -1, 1.5, 2 ** 31, 9, "3"],
        lens: false,
        alerts: false,
        alertsSeenAt: "not a date",
        notify: "yes",
      }),
    );
    expect(p).toEqual({ onboarded: true, edition: "us", services: ["netflix", "hulu"], saved: [5, 9], lens: false, alerts: false, alertsSeenAt: null, notify: false });
    expect(parsePrefs(JSON.stringify({ saved: Array.from({ length: 150 }, (_, i) => i + 1) })).saved).toHaveLength(100);
    expect(parsePrefs(JSON.stringify({ edition: "fr" })).edition).toBe("tr");
  });
});
