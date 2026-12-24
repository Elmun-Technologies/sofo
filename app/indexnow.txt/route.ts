import { indexNowKey } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";

/** Ownership file for IndexNow; 404 until INDEXNOW_KEY is set. */
export function GET() {
  const key = indexNowKey();
  return key ? new Response(key, { headers: { "Content-Type": "text/plain" } }) : new Response("Not found", { status: 404 });
}
