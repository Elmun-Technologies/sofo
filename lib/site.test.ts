import { describe, expect, it } from "vitest";
import { siteVerification } from "./site";

describe("siteVerification", () => {
  it("is undefined without tokens", () => {
    expect(siteVerification({})).toBeUndefined();
    expect(siteVerification({ NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: "  " })).toBeUndefined();
  });
  it("maps Google and Bing tokens", () => {
    expect(siteVerification({ NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: "g-1", NEXT_PUBLIC_BING_SITE_VERIFICATION: "b-2" })).toEqual({
      google: "g-1",
      other: { "msvalidate.01": "b-2" },
    });
  });
});
