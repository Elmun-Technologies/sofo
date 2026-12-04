import { afterEach, describe, expect, it, vi } from "vitest";
import { AlertsConfigurationError, getAlertsSigningKey, signUserRef, verifyUserRef } from "./token";

afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("alert signing configuration", () => {
  it("requires a private signing secret in production", () => {
    expect(() => getAlertsSigningKey({ NODE_ENV: "production" })).toThrow(AlertsConfigurationError);
    expect(() => getAlertsSigningKey({ NODE_ENV: "production", ALERTS_SECRET: " ", CRON_SECRET: "" })).toThrow(AlertsConfigurationError);
  });

  it("prefers ALERTS_SECRET, with the documented CRON_SECRET fallback", () => {
    expect(getAlertsSigningKey({ NODE_ENV: "production", ALERTS_SECRET: "private", CRON_SECRET: "other" })).toBe("private");
    expect(getAlertsSigningKey({ NODE_ENV: "production", ALERTS_SECRET: "", CRON_SECRET: "fallback" })).toBe("fallback");
  });

  it("keeps the development fallback outside production only", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(getAlertsSigningKey({ NODE_ENV: "development" })).toBe("sofo-dev-alerts-secret");
  });

  it("does not sign or verify with a development key implicitly in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ALERTS_SECRET", "");
    vi.stubEnv("CRON_SECRET", "");
    const token = signUserRef("cmw3k2isc000103pl07594r5u", "sofo-dev-alerts-secret");
    expect(() => signUserRef("cmw3k2isc000103pl07594r5u")).toThrow(AlertsConfigurationError);
    expect(() => verifyUserRef(token)).toThrow(AlertsConfigurationError);
  });
});
