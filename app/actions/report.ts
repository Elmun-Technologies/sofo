"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { posInt } from "../../lib/admin/validate";
import { isActionOrigin } from "../../lib/http/action-origin";
import { clientKey, createRateLimiter } from "../../lib/http/rate-limit";

const KINDS = ["not_on_service", "wrong_language", "wrong_price", "broken_link", "other"] as const;
type Kind = (typeof KINDS)[number];

export type ReportState = { ok: boolean; message: string } | null;

// Anti-spam for the unauthenticated report writer (per instance; see lib/http/rate-limit.ts).
const limiter = createRateLimiter(60_000, 10);

/** "Something wrong?" — queued for re-check within 24h (ErrorReport, admin QA). */
export async function submitReport(_prev: ReportState, form: FormData): Promise<ReportState> {
  const h = await headers();
  if (!isActionOrigin(h) || !(form instanceof FormData)) return { ok: false, message: "Invalid request." };
  if (limiter.limited(clientKey(h))) return { ok: false, message: "Too many reports. Try again in a minute." };

  const titleId = posInt(form.get("titleId"));
  const kind = form.get("kind");
  const offerIdRaw = form.get("offerId");
  const hasOffer = offerIdRaw !== null && offerIdRaw !== "";
  const offerId = hasOffer ? posInt(offerIdRaw) : null;
  const rawNote = form.get("note");
  if (!titleId || typeof kind !== "string" || !KINDS.includes(kind as Kind) || (hasOffer && !offerId) || (rawNote !== null && typeof rawNote !== "string")) {
    return { ok: false, message: "Please pick what's wrong." };
  }
  const note = rawNote?.trim().slice(0, 500) || null;

  const title = await db.title.findUnique({ where: { id: titleId }, select: { id: true } });
  if (!title) return { ok: false, message: "Unknown title." };
  const offer = offerId ? await db.offer.findFirst({ where: { id: offerId, titleId }, select: { id: true } }) : null;
  if (offerId && !offer) return { ok: false, message: "Unknown option for this title. Please refresh and try again." };

  await db.errorReport.create({ data: { titleId, offerId: offer?.id ?? null, kind: kind as Kind, note } });
  return { ok: true, message: "Thanks — we'll re-check this within 24 hours." };
}
