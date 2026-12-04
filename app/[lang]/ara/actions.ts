"use server";

import { headers } from "next/headers";
import type { RequestState } from "@/components/search/request-title-form";
import { getEdition } from "@/lib/editions";
import { isActionOrigin } from "@/lib/http/action-origin";
import { clientKey, createRateLimiter } from "@/lib/http/rate-limit";
import { recordRejection } from "@/lib/http/reject-stats";
import { recordSearch } from "@/lib/search";

// Anti-spam for the unauthenticated aggregate counter (per instance; see lib/http/rate-limit.ts).
const limiter = createRateLimiter(60_000, 10);

/**
 * "Request this title": stored as an aggregate SearchStat row (zeroResults = true) — no email,
 * no IP, no personal data. Editors see the most requested missing titles in the admin queue.
 */
export async function requestTitle(_prev: RequestState, form: FormData): Promise<RequestState> {
  if (!isActionOrigin(await headers()) || !(form instanceof FormData)) {
    recordRejection("origin");
    return { status: "error", message: "Invalid request." };
  }
  const raw = form.get("title");
  const title = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
  // Honeypot: bots fill every field; pretend success without recording or spending rate budget.
  if (form.get("website")) return { status: "done", title };
  if (limiter.limited(clientKey(await headers()))) {
    recordRejection("rate_limit");
    return { status: "error", message: "Too many requests. Try again in a minute." };
  }
  const lang = form.get("lang");
  const edition = getEdition(typeof lang === "string" ? lang : "");
  if (!edition) {
    recordRejection("input");
    return { status: "error", message: "Unknown edition." };
  }
  if (title.length < 2) {
    recordRejection("input");
    return { status: "error", message: "Type the title you are looking for." };
  }
  if (title.length > 100) {
    recordRejection("input");
    return { status: "error", message: "That is a bit long — 100 characters max." };
  }
  await recordSearch(edition, title, true);
  return { status: "done", title };
}
