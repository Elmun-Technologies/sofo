import { describe, expect, it } from "vitest";
import { adminAuthMode, checkBasicAuth, checkBearerAuth, isAdminRequest, safeEqual } from "./auth";

const basic = (u: string, p: string) => `Basic ${Buffer.from(`${u}:${p}`, "utf8").toString("base64")}`;

describe("admin auth", () => {
  it("mode depends on env", () => {
    expect(adminAuthMode({ ADMIN_USER: "a", ADMIN_PASSWORD: "b", NODE_ENV: "production" })).toBe("basic");
    expect(adminAuthMode({ NODE_ENV: "production" })).toBe("disabled");
    expect(adminAuthMode({ ADMIN_USER: "a", NODE_ENV: "development" })).toBe("dev");
  });
  it("safeEqual", async () => {
    expect(await safeEqual("secret", "secret")).toBe(true);
    expect(await safeEqual("secret", "secreT")).toBe(false);
    expect(await safeEqual("", "x")).toBe(false);
  });
  it("checks Basic credentials (password may contain ':')", async () => {
    expect(await checkBasicAuth(basic("admin", "p:w"), "admin", "p:w")).toBe(true);
    expect(await checkBasicAuth(basic("admin", "nope"), "admin", "p:w")).toBe(false);
    expect(await checkBasicAuth("Bearer x", "admin", "p:w")).toBe(false);
    expect(await checkBasicAuth("Basic !!!", "admin", "p:w")).toBe(false);
    expect(await checkBasicAuth(null, "admin", "p:w")).toBe(false);
  });
  it("isAdminRequest", async () => {
    const env = { ADMIN_USER: "u", ADMIN_PASSWORD: "p", NODE_ENV: "production" };
    expect(await isAdminRequest(basic("u", "p"), env)).toBe(true);
    expect(await isAdminRequest(undefined, env)).toBe(false);
    expect(await isAdminRequest(undefined, { NODE_ENV: "production" })).toBe(false);
    expect(await isAdminRequest(undefined, { NODE_ENV: "development" })).toBe(true);
  });
});

describe("authentication header parsing", () => {
  it("decodes UTF-8 credentials, including a colon in the password", async () => {
    expect(await checkBasicAuth(basic("İsm", "Şifre:🔐"), "İsm", "Şifre:🔐")).toBe(true);
    expect(await checkBasicAuth(basic("İsm", "Şifre:🔐").replace("Basic", "basic"), "İsm", "Şifre:🔐")).toBe(true);
    expect(await checkBasicAuth(basic("İsm", "Şifre:🔐"), "İsm", "different")).toBe(false);
  });

  it("rejects malformed UTF-8 rather than silently replacing bytes", async () => {
    const invalid = `Basic ${Buffer.from([0xff, 0x3a, 0xff]).toString("base64")}`;
    expect(await checkBasicAuth(invalid, "�", "�")).toBe(false);
  });

  it.each([null, undefined, "test-token", "Bearer", "Bearer ", "Basic test-token", "Bearer wrong", "Bearer test-token extra", "Bearer test-token\n"])("rejects invalid Bearer header %j", async (header) => {
    expect(await checkBearerAuth(header, "test-token")).toBe(false);
  });

  it("supports case-insensitive Bearer and HTTP whitespace, but not an empty configured token", async () => {
    expect(await checkBearerAuth("Bearer test-token", "test-token")).toBe(true);
    expect(await checkBearerAuth("bEaReR\t test-token  ", "test-token")).toBe(true);
    expect(await checkBearerAuth("Bearer test-token", "")).toBe(false);
  });
});
