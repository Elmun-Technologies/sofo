import { describe, expect, it } from "vitest";
import { parseSubscribeInput } from "./validate";

describe("subscription title IDs", () => {
  it.each([0, -1, 1.5, Infinity, NaN, 2 ** 31, Number.MAX_SAFE_INTEGER, 1e30, "1", null])("rejects invalid or overflowing id %j before a DB call", (titleId) => {
    expect(parseSubscribeInput({ contact: "qa@example.test", edition: "tr", alerts: [{ titleId, kinds: ["leaving"] }] })).toEqual({ ok: false, error: "Invalid title." });
  });

  it("accepts the positive int32 boundary", () => {
    expect(parseSubscribeInput({ contact: "qa@example.test", edition: "tr", alerts: [{ titleId: 2 ** 31 - 1, kinds: ["leaving"] }] }).ok).toBe(true);
  });
});
