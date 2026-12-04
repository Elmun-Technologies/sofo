/**
 * Defence in depth for browser mutations (Server Actions and fetch-based API routes), in addition
 * to Next's own CSRF check. Missing/malformed origins fail closed. Like Next, prefer the public
 * forwarded host. Deployment proxies MUST overwrite X-Forwarded-Host with a single trusted host and
 * sanitize X-Forwarded-For. This is CSRF protection, not authentication or anti-spam.
 */
export function isActionOrigin(headers: Pick<Headers, "get">, trustedOrigin?: string): boolean {
  const origin = headers.get("origin");
  if (!origin) return false;
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  if (!host) return false;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if ((url.protocol !== "https:" && url.protocol !== "http:") || url.origin !== origin) return false;
  if (url.host === host) return true;
  // A deployment may declare its public origin (NEXT_PUBLIC_SITE_URL); browsers can only send
  // their own origin, so an exact full-origin match there is safe even if Host headers differ.
  if (trustedOrigin) {
    try {
      const trusted = new URL(trustedOrigin);
      if ((trusted.protocol === "https:" || trusted.protocol === "http:") && trusted.origin === origin) return true;
    } catch {
      /* ignore bad env */
    }
  }
  return false;
}
