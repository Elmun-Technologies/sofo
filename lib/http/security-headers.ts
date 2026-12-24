/**
 * Response headers applied to every route (next.config.ts → headers()).
 *
 * Deliberately NOT a full script/style CSP: GA4 (after consent), the YouTube trailer iframe and
 * Next's inline bootstrap scripts would need nonces on every page, which turns ISR pages dynamic.
 * The directives below are the ones that cost nothing: clickjacking, <base> hijack, form exfiltration
 * and plugin content. No `upgrade-insecure-requests` — local http builds (E2E, smoke) must keep working.
 */
export const SECURITY_HEADERS: ReadonlyArray<{ key: string; value: string }> = [
  // No `preload`: joining the preload list is a founder decision (hard to undo, covers every subdomain).
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  // Outbound "Watch on …" links open the services in new tabs; allow-popups keeps them working.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  // web-share stays on for the share-card flow (navigator.share with files).
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), web-share=(self)",
  },
];

/** /embed/* is the one place other sites may frame (V7 widget): static HTML, so it can carry a full CSP. */
export const EMBED_HEADERS: ReadonlyArray<{ key: string; value: string }> = [
  ...SECURITY_HEADERS.filter((h) => !["X-Frame-Options", "Content-Security-Policy", "Cross-Origin-Opener-Policy"].includes(h.key)),
  {
    key: "Content-Security-Policy",
    value: "default-src 'none'; img-src 'self' https://image.tmdb.org; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors *",
  },
];

/** Long-lived caching for static files in /public whose names are not content-hashed. */
export const STATIC_CACHE_RULES: ReadonlyArray<{ source: string; value: string }> = [
  // Fonts change only with a deliberate swap; a week of staleness is acceptable.
  { source: "/fonts/:path*", value: "public, max-age=2592000, stale-while-revalidate=604800" },
  { source: "/og-default.png", value: "public, max-age=86400, stale-while-revalidate=604800" },
  { source: "/sample/:path*", value: "public, max-age=86400, stale-while-revalidate=604800" },
];
