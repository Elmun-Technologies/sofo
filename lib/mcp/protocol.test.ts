import { describe, expect, it } from "vitest";
import { argInt, argString, handleMessage, jsonResult, negotiateVersion, RPC, ToolInputError, type McpServer } from "./protocol";

const server: McpServer = {
  info: { name: "t", title: "T", version: "1" },
  instructions: "x",
  tools: [
    {
      def: { name: "echo", title: "Echo", description: "", inputSchema: { type: "object" } },
      run: async (args) => {
        const q = argString(args, "q", { required: true, max: 5 });
        if (q === "boom") throw new Error("internal detail");
        return jsonResult({ q });
      },
    },
  ],
};

const call = (msg: unknown) => handleMessage(server, msg);

describe("handleMessage", () => {
  it("initialize negotiates the protocol version and declares tools", async () => {
    const r = (await call({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } })) as { result: Record<string, unknown> };
    expect(r.result).toMatchObject({ protocolVersion: "2025-06-18", capabilities: { tools: { listChanged: false } }, serverInfo: { name: "t" } });
    expect(negotiateVersion("1999-01-01")).toBe("2025-11-25");
  });

  it("notifications and client responses get no answer", async () => {
    expect(await call({ jsonrpc: "2.0", method: "notifications/initialized" })).toBeNull();
    expect(await call({ jsonrpc: "2.0", id: 5, result: {} })).toBeNull();
  });

  it("tools/list and tools/call", async () => {
    const list = (await call({ jsonrpc: "2.0", id: "a", method: "tools/list" })) as { result: { tools: { name: string }[] } };
    expect(list.result.tools.map((t) => t.name)).toEqual(["echo"]);
    const ok = (await call({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "echo", arguments: { q: "hi" } } })) as { result: { structuredContent: unknown; content: { text: string }[] } };
    expect(ok.result.structuredContent).toEqual({ q: "hi" });
    expect(JSON.parse(ok.result.content[0]!.text)).toEqual({ q: "hi" });
  });

  it("bad arguments are tool errors the model can fix; crashes do not leak details", async () => {
    const bad = (await call({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "echo", arguments: { q: "toolong" } } })) as { result: { isError: boolean; content: { text: string }[] } };
    expect(bad.result.isError).toBe(true);
    expect(bad.result.content[0]!.text).toContain("at most 5");
    const boom = (await call({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "echo", arguments: { q: "boom" } } })) as { result: { isError: boolean; content: { text: string }[] } };
    expect(boom.result.isError).toBe(true);
    expect(boom.result.content[0]!.text).not.toContain("internal detail");
  });

  it("protocol errors", async () => {
    expect(await call("nope")).toMatchObject({ id: null, error: { code: RPC.invalidRequest } });
    expect(await call({ jsonrpc: "2.0", id: 1, method: "nope/nope" })).toMatchObject({ id: 1, error: { code: RPC.methodNotFound } });
    expect(await call({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "missing" } })).toMatchObject({ error: { code: RPC.invalidParams } });
    expect(await call({ jsonrpc: "2.0", id: { x: 1 }, method: "ping" })).toMatchObject({ id: null, error: { code: RPC.invalidRequest } });
    expect(await call({ jsonrpc: "2.0", id: 1, method: "ping", params: [] })).toMatchObject({ error: { code: RPC.invalidParams } });
  });
});

describe("argument helpers", () => {
  it("argInt bounds and numeric strings", () => {
    expect(argInt({ n: "7" }, "n", { min: 1, max: 10 })).toBe(7);
    expect(argInt({}, "n", { min: 1, max: 10, fallback: 3 })).toBe(3);
    expect(() => argInt({ n: 11 }, "n", { min: 1, max: 10 })).toThrow(ToolInputError);
    expect(() => argInt({ n: 1.5 }, "n", { min: 1, max: 10 })).toThrow(ToolInputError);
  });
});
