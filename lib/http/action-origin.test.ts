import { describe, expect, it } from "vitest";
import { isActionOrigin } from "./action-origin";

describe("Server Action browser origin", () => {
  it.each([null, "null", "garbage", "https://evil.example", "ftp://sofo.example", "https://user@sofo.example", "https://sofo.example/path", "https://sofo.example?query", "https://sofo.example#fragment", "https://sofo.example:444"])("rejects nonmatching or malformed origin %j without throwing", (origin) => {
    const headers = new Headers({ host: "sofo.example" });
    if (origin !== null) headers.set("origin", origin);
    expect(isActionOrigin(headers)).toBe(false);
  });
  it("allows normal HTTP(S), IPv6 and port-bearing local hosts", () => {
    for (const origin of ["https://sofo.example", "http://127.0.0.1:3100", "http://[::1]:3000"]) {
      expect(isActionOrigin(new Headers({ origin, host: new URL(origin).host }))).toBe(true);
    }
  });
  it("requires a host and never falls back from an untrusted forwarded host", () => {
    expect(isActionOrigin(new Headers({ origin: "https://sofo.example" }))).toBe(false);
    expect(isActionOrigin(new Headers({ origin: "https://sofo.example", host: "sofo.example", "x-forwarded-host": "evil.example" }))).toBe(false);
    expect(isActionOrigin(new Headers({ origin: "https://sofo.example", host: "internal:3000", "x-forwarded-host": "sofo.example, internal:3000" }))).toBe(false);
  });
  it("uses the single public host behind a trusted reverse proxy", () => {
    expect(isActionOrigin(new Headers({ origin: "https://sofo.example", host: "internal:3000", "x-forwarded-host": "sofo.example" }))).toBe(true);
  });
});

describe("trusted public origin fallback (NEXT_PUBLIC_SITE_URL)", () => {
  const headers = (extra: Record<string, string> = {}) => new Headers({ origin: "https://sofo.tv", host: "internal:3000", ...extra });
  it("accepts an exact full-origin match even when the Host header is internal", () => {
    expect(isActionOrigin(headers(), "https://sofo.tv")).toBe(true);
    expect(isActionOrigin(headers({ "x-forwarded-host": "sofo.tv" }))).toBe(true);
  });
  it.each([
    ["https://sofo.tv/", "trailing slash — normalized origin still matches", true],
    ["https://sofo.tv:443", "explicit default port normalizes to the same origin", true],
    ["https://evil.example", "a different trusted origin never matches", false],
    ["http://sofo.tv", "scheme downgrades do not match", false],
    ["https://sofo.tv.evil.example", "host suffix tricks do not match", false],
    ["garbage", "a malformed site URL is ignored, not trusted", false],
  ])("trustedOrigin %s → %s (%s)", (trustedOrigin, _label, expected) => {
    expect(isActionOrigin(headers(), trustedOrigin)).toBe(expected);
  });
  it("still requires a valid browser-shaped origin with the fallback", () => {
    for (const origin of ["null", "ftp://sofo.tv", "https://sofo.tv/path", "https://user@sofo.tv"]) {
      expect(isActionOrigin(new Headers({ origin, host: "internal:3000" }), "https://sofo.tv")).toBe(false);
    }
    expect(isActionOrigin(new Headers({ host: "sofo.tv" }), "https://sofo.tv")).toBe(false);
  });
});
