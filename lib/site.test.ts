import { describe, expect, it } from "vitest";
import { siteVerification } from "./site";

describe("siteVerification", () => {
  it("adds no tag when no token is set", () => {
    expect(siteVerification({})).toEqual({});
    expect(siteVerification({ GOOGLE_SITE_VERIFICATION: "  " })).toEqual({});
  });

  it("maps Google, Yandex and Bing tokens to Next metadata", () => {
    expect(siteVerification({ GOOGLE_SITE_VERIFICATION: " g-1 ", YANDEX_SITE_VERIFICATION: "y-2", BING_SITE_VERIFICATION: "b-3" })).toEqual({
      verification: { google: "g-1", yandex: "y-2", other: { "msvalidate.01": "b-3" } },
    });
    expect(siteVerification({ BING_SITE_VERIFICATION: "b" })).toEqual({ verification: { other: { "msvalidate.01": "b" } } });
  });
});
