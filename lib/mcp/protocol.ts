/**
 * Minimal MCP server core (JSON-RPC 2.0 over Streamable HTTP, stateless, JSON responses only).
 * Pure: no DB, no Next — the route handler and the tool registry are injected, so it is unit-tested
 * without a server. Spec: https://modelcontextprotocol.io/specification (2025-03-26 … 2025-11-25).
 */

/** Newest first; `initialize` echoes the client's version when we support it, else offers the newest. */
export const SUPPORTED_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"] as const;

export type JsonRpcId = string | number;
export type JsonRpcError = { code: number; message: string; data?: unknown };
export type JsonRpcResponse = { jsonrpc: "2.0"; id: JsonRpcId | null } & ({ result: unknown } | { error: JsonRpcError });

export const RPC = { parse: -32700, invalidRequest: -32600, methodNotFound: -32601, invalidParams: -32602, internal: -32603 } as const;

export type ToolResult = {
  content: { type: "text"; text: string }[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
};

export type ToolDef = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean; openWorldHint?: boolean; idempotentHint?: boolean; destructiveHint?: boolean; title?: string };
};

export type Tool = { def: ToolDef; run: (args: Record<string, unknown>) => Promise<ToolResult> };

export type McpServer = {
  info: { name: string; title: string; version: string; websiteUrl?: string };
  instructions: string;
  tools: Tool[];
};

/** Thrown by tool handlers for bad arguments: returned to the model as a tool error it can correct. */
export class ToolInputError extends Error {}

/** Tool result whose text block carries the same JSON as structuredContent (clients without structured output). */
export function jsonResult(data: Record<string, unknown>, isError = false): ToolResult {
  return { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data, ...(isError ? { isError } : {}) };
}

export function errorResult(message: string): ToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const validId = (v: unknown): v is JsonRpcId => (typeof v === "string" && v.length <= 200) || (typeof v === "number" && Number.isFinite(v));

const ok = (id: JsonRpcId, result: unknown): JsonRpcResponse => ({ jsonrpc: "2.0", id, result });
const fail = (id: JsonRpcId | null, code: number, message: string): JsonRpcResponse => ({ jsonrpc: "2.0", id, error: { code, message } });

export function negotiateVersion(requested: unknown): string {
  return typeof requested === "string" && (SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(requested) ? requested : SUPPORTED_PROTOCOL_VERSIONS[0];
}

/**
 * Handles one JSON-RPC message. Returns null for notifications and for client responses
 * (the HTTP layer answers those with 202 Accepted).
 */
export async function handleMessage(server: McpServer, msg: unknown): Promise<JsonRpcResponse | null> {
  if (!isObject(msg) || msg.jsonrpc !== "2.0") return fail(null, RPC.invalidRequest, "Invalid JSON-RPC 2.0 message.");
  // A response to a server request (we never send any) or a notification: nothing to answer.
  if (!("method" in msg)) return null;
  if (typeof msg.method !== "string") return fail(validId(msg.id) ? msg.id : null, RPC.invalidRequest, "method must be a string.");
  if (!("id" in msg)) return null;
  if (!validId(msg.id)) return fail(null, RPC.invalidRequest, "id must be a string or a number.");
  const id = msg.id;
  const params = msg.params === undefined ? {} : msg.params;
  if (!isObject(params)) return fail(id, RPC.invalidParams, "params must be an object.");

  switch (msg.method) {
    case "initialize":
      return ok(id, {
        protocolVersion: negotiateVersion(params.protocolVersion),
        capabilities: { tools: { listChanged: false } },
        serverInfo: server.info,
        instructions: server.instructions,
      });
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: server.tools.map((t) => t.def) });
    case "tools/call": {
      const name = params.name;
      const tool = typeof name === "string" ? server.tools.find((t) => t.def.name === name) : undefined;
      if (!tool) return fail(id, RPC.invalidParams, `Unknown tool: ${typeof name === "string" ? name.slice(0, 80) : "(none)"}`);
      const args = params.arguments === undefined ? {} : params.arguments;
      if (!isObject(args)) return ok(id, errorResult("arguments must be an object."));
      try {
        return ok(id, await tool.run(args));
      } catch (error) {
        if (error instanceof ToolInputError) return ok(id, errorResult(error.message));
        console.error("[mcp] tool failed", tool.def.name, error);
        return ok(id, errorResult("The tool failed on the server. Try again later."));
      }
    }
    // Optional capabilities we do not offer, answered empty so generic clients do not error out.
    case "resources/list":
      return ok(id, { resources: [] });
    case "prompts/list":
      return ok(id, { prompts: [] });
    default:
      return fail(id, RPC.methodNotFound, `Method not found: ${msg.method.slice(0, 80)}`);
  }
}

// ───────────────────────── Argument helpers (tool input validation) ─────────────────────────

export function argString(args: Record<string, unknown>, key: string, opts: { required?: boolean; max?: number } = {}): string | undefined {
  const v = args[key];
  if (v === undefined || v === null || v === "") {
    if (opts.required) throw new ToolInputError(`"${key}" is required.`);
    return undefined;
  }
  if (typeof v !== "string") throw new ToolInputError(`"${key}" must be a string.`);
  const s = v.trim();
  if (opts.required && !s) throw new ToolInputError(`"${key}" is required.`);
  if (opts.max && s.length > opts.max) throw new ToolInputError(`"${key}" must be at most ${opts.max} characters.`);
  return s || undefined;
}

export function argInt(args: Record<string, unknown>, key: string, opts: { min: number; max: number; fallback?: number }): number | undefined {
  const v = args[key];
  if (v === undefined || v === null) return opts.fallback;
  const n = typeof v === "string" && /^\d+$/.test(v) ? Number(v) : v;
  if (typeof n !== "number" || !Number.isInteger(n) || n < opts.min || n > opts.max) {
    throw new ToolInputError(`"${key}" must be an integer between ${opts.min} and ${opts.max}.`);
  }
  return n;
}

export function argEnum<T extends string>(args: Record<string, unknown>, key: string, values: readonly T[], fallback?: T): T | undefined {
  const v = args[key];
  if (v === undefined || v === null || v === "") return fallback;
  if (typeof v !== "string" || !(values as readonly string[]).includes(v)) throw new ToolInputError(`"${key}" must be one of: ${values.join(", ")}.`);
  return v as T;
}
