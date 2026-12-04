import type { Metadata } from "next";
import { DEMO_DATA } from "../site";

/**
 * A page-level `robots: undefined` clears the parent layout's robots metadata in Next.js.
 * Always repeat the demo restriction before applying a page's own quality/filter gate.
 */
export function robotsForPage(indexable: boolean, demo = DEMO_DATA): Metadata["robots"] {
  if (demo) return { index: false, follow: false };
  return indexable ? undefined : { index: false, follow: true };
}
