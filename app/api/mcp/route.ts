import { JsonBodyError, readJsonBody } from "@/lib/http/json-body";
import { clientKey, createRateLimiter } from "@/lib/http/rate-limit";
import { recordRejection } from "@/lib/http/reject-stats";
import { handleMessage, RPC, SUPPORTED_PROTOCOL_VERSIONS, type JsonRpcResponse } from "@/lib/mcp/protocol";
import { sofoMcpServer } from "@/lib/mcp/sofo-tools";

/**
 * Sofo MCP server — POST /api/mcp (Streamable HTTP, stateless, JSON responses; no SSE stream).
 * Public and read-only: assistants (ChatGPT apps, Claude connectors, any MCP client) query the same
 * verified availability the pages show. No auth, no session, no personal data; per-instance rate limit.
 */
export const dynamic = "force-dynamic";

const MAX_BODY = 64 * 1024;
const MAX_BATCH = 10;
const limiter = createRateLimiter(60_000, 120);

const headers = { "Cache-Control": "no-store", "Content-Type": "application/json" };

function rpcError(status: number, code: number, message: string): Response {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code, message } }), { status, headers });
}

export async function POST(req: Request): Promise<Response> {
  if (limiter.limited(clientKey(req.headers))) {
    recordRejection("rate_limit");
    return new Response(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: RPC.internal, message: "Too many requests." } }), {
      status: 429,
      headers: { ...headers, "Retry-After": "60" },
    });
  }
  const version = req.headers.get("mcp-protocol-version");
  if (version && !(SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(version)) {
    return rpcError(400, RPC.invalidRequest, `Unsupported MCP-Protocol-Version: ${version.slice(0, 20)}`);
  }

  let body: unknown;
  try {
    body = await readJsonBody(req, MAX_BODY);
  } catch (error) {
    recordRejection("input");
    if (error instanceof JsonBodyError) return rpcError(error.status, error.status === 400 ? RPC.parse : RPC.invalidRequest, error.message);
    throw error;
  }

  const server = sofoMcpServer();
  if (Array.isArray(body)) {
    if (body.length === 0 || body.length > MAX_BATCH) return rpcError(400, RPC.invalidRequest, `A batch holds 1–${MAX_BATCH} messages.`);
    const out = (await Promise.all(body.map((m) => handleMessage(server, m)))).filter((r): r is JsonRpcResponse => r !== null);
    return out.length ? new Response(JSON.stringify(out), { status: 200, headers }) : new Response(null, { status: 202 });
  }
  const res = await handleMessage(server, body);
  return res ? new Response(JSON.stringify(res), { status: 200, headers }) : new Response(null, { status: 202 });
}

/** No server-initiated stream (stateless server): GET and DELETE are not offered. */
export function GET(): Response {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}

export function DELETE(): Response {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
