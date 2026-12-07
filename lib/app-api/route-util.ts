/** Shared bits of the app API v1 route handlers. */
import type { Edition } from "../editions";
import { resolveEdition } from "../us/resolve";
import { CORS_HEADERS } from "./serialize";

export function appJson(body: unknown, init: { status?: number; maxAge?: number } = {}): Response {
  const maxAge = init.maxAge ?? 60;
  return Response.json(body, {
    status: init.status ?? 200,
    headers: { ...CORS_HEADERS, "cache-control": init.status && init.status >= 400 ? "no-store" : `public, max-age=${maxAge}, s-maxage=${maxAge * 5}, stale-while-revalidate=600` },
  });
}

export function appOptions(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

/** `?edition=tr|us` (default tr). */
export function editionParam(sp: URLSearchParams): Edition | Response {
  const e = resolveEdition(sp.get("edition") ?? "tr");
  return e ?? appJson({ error: "Unknown edition. Use edition=tr or edition=us." }, { status: 400 });
}
