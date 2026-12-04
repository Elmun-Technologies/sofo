import { headers } from "next/headers";
import { isAdminRequest } from "./auth";
import { isActionOrigin } from "../http/action-origin";
import { recordRejection } from "../http/reject-stats";

/** Re-check admin auth inside server actions (defence in depth behind proxy.ts). */
export async function requireAdmin(): Promise<void> {
  const h = await headers();
  if (!(await isAdminRequest(h.get("authorization")))) {
    recordRejection("auth");
    throw new Error("Unauthorized");
  }
  if (!isActionOrigin(h)) {
    recordRejection("origin");
    throw new Error("Invalid request");
  }
}
