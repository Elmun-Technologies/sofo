import { describe, expect, it } from "vitest";
import { androidAssetLinks, appleAppSiteAssociation, jsonFile } from "./app-links";

const FP = Array.from({ length: 32 }, (_, i) => (i * 7).toString(16).padStart(2, "0").toUpperCase()).join(":");

describe("app link files", () => {
  it("iOS file only for a valid team id, title pages only", () => {
    expect(appleAppSiteAssociation(undefined)).toBeNull();
    expect(appleAppSiteAssociation("short")).toBeNull();
    expect(appleAppSiteAssociation("ab12cd34ef")).toEqual({
      applinks: {
        details: [
          {
            appIDs: ["AB12CD34EF.tv.sofo.app"],
            components: ["/tr/film/*", "/tr/dizi/*", "/us/movie/*", "/us/tv/*"].map((p) => ({ "/": p, comment: "title page" })),
          },
        ],
      },
    });
  });

  it("Android file only when every fingerprint is a SHA-256", () => {
    expect(androidAssetLinks(undefined)).toBeNull();
    expect(androidAssetLinks(`${FP},nope`)).toBeNull();
    const r = androidAssetLinks(` ${FP.toLowerCase()} , ${FP} `);
    expect(r).toEqual([{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: "tv.sofo.app", sha256_cert_fingerprints: [FP] } }]);
  });

  it("missing configuration is a 404, not an empty file", async () => {
    expect(jsonFile(null).status).toBe(404);
    const ok = jsonFile({ a: 1 });
    expect(ok.headers.get("content-type")).toBe("application/json");
    expect(await ok.json()).toEqual({ a: 1 });
  });
});
