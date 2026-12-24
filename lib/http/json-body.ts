/** Bounded JSON parsing for Route Handlers (Web APIs, compatible with Node and Workers). */
export class JsonBodyError extends Error {
  constructor(message: string, public readonly status: 400 | 413 | 415) {
    super(message);
  }
}

export const JSON_BODY_LIMITS = { subscribe: 20_000, telegram: 64 * 1024, setup: 4096, ingest: 8 * 1024 * 1024 } as const;

/** Limits bytes while streaming, including chunked uploads without Content-Length. */
export async function readJsonBody(req: Request, maxBytes: number): Promise<unknown> {
  const mediaType = req.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") throw new JsonBodyError("Content-Type must be application/json.", 415);
  const declared = req.headers.get("content-length");
  if (declared && /^\d+$/.test(declared) && Number(declared) > maxBytes) throw new JsonBodyError("Request too large.", 413);
  if (!req.body) throw new JsonBodyError("Invalid JSON body.", 400);

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new JsonBodyError("Request too large.", 413);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
  } catch (error) {
    if (error instanceof JsonBodyError) throw error;
    throw new JsonBodyError("Invalid JSON body.", 400);
  } finally {
    reader.releaseLock();
  }
}
