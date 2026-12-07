/**
 * Files that let sofo links open in the app (iOS universal links, Android app links). Pure builders; the
 * routes in app/.well-known/* answer them only when the founder sets the store identities
 * (APP_APPLE_TEAM_ID, APP_ANDROID_SHA256), else 404 — never a file pointing at an app that isn't ours.
 * Paths = title pages only (mobile/src/lib/links.ts maps them; mobile/app.config.ts lists the same prefixes).
 */
export const APP_BUNDLE_ID = "tv.sofo.app";
export const APP_LINK_PATHS = ["/tr/film/*", "/tr/dizi/*", "/us/movie/*", "/us/tv/*"];

export function appleAppSiteAssociation(teamId: string | undefined): object | null {
  const team = teamId?.trim().toUpperCase();
  if (!team || !/^[A-Z0-9]{10}$/.test(team)) return null;
  return {
    applinks: {
      details: [{ appIDs: [`${team}.${APP_BUNDLE_ID}`], components: APP_LINK_PATHS.map((p) => ({ "/": p, comment: "title page" })) }],
    },
  };
}

/** `fingerprints` = comma-separated SHA-256 signing-certificate fingerprints (Play App Signing + upload key). */
export function androidAssetLinks(fingerprints: string | undefined): object[] | null {
  const list = (fingerprints ?? "")
    .split(",")
    .map((f) => f.trim().toUpperCase())
    .filter(Boolean);
  if (!list.length || !list.every((f) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f))) return null;
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: APP_BUNDLE_ID, sha256_cert_fingerprints: [...new Set(list)] },
    },
  ];
}

export function jsonFile(body: unknown): Response {
  if (!body) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  return new Response(JSON.stringify(body), { headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" } });
}
