import { redirect } from "next/navigation";
import { pdPaths } from "@/lib/queries/public-domain";

/** The US home is the public-domain section until the full US edition launches. */
export default function UsHome() {
  redirect(pdPaths.hub);
}
