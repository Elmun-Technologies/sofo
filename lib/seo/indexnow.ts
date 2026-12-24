/**
 * IndexNow (Bing, Yandex, Seznam, Naver): tells them which pages changed. Google does not use it.
 * Off until INDEXNOW_KEY is set; the key is public by design and served at /indexnow.txt.
 */
import type { PageEntry } from "./pages";

export const INDEXNOW_KEY_PATH = "/indexnow.txt";
const ENDPOINT = "https://api.indexnow.org/indexnow";
/** Protocol limit is 10 000 URLs per request. */
export const INDEXNOW_BATCH = 10_000;

export function indexNowKey(env: Record<string, string | undefined> = process.env): string | null {
  const key = env.INDEXNOW_KEY?.trim();
  return key && /^[A-Za-z0-9-]{8,128}$/.test(key) ? key : null;
}

/** Indexable title pages whose availability changed, plus the calendar page. */
export function changedPaths(pages: readonly PageEntry[], changedTitleIds: ReadonlySet<number>): string[] {
  if (changedTitleIds.size === 0) return [];
  return pages
    .filter((p) => p.index && ((p.type === "title" && p.entityId !== null && changedTitleIds.has(p.entityId)) || p.type === "new_leaving"))
    .map((p) => p.path);
}

export async function submitIndexNow(opts: { origin: string; key: string; paths: readonly string[]; fetchImpl?: typeof fetch }): Promise<number> {
  const f = opts.fetchImpl ?? fetch;
  let sent = 0;
  for (let i = 0; i < opts.paths.length; i += INDEXNOW_BATCH) {
    const urlList = opts.paths.slice(i, i + INDEXNOW_BATCH).map((p) => new URL(p, opts.origin).toString());
    const res = await f(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(opts.origin).host, key: opts.key, keyLocation: new URL(INDEXNOW_KEY_PATH, opts.origin).toString(), urlList }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`IndexNow HTTP ${res.status}`);
    sent += urlList.length;
  }
  return sent;
}
