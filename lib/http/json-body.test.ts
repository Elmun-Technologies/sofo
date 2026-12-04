import { describe, expect, it } from "vitest";
import { readJsonBody } from "./json-body";

function request(body: string, headers: HeadersInit = { "content-type": "application/json" }) {
  return new Request("https://sofo.test/api", { method: "POST", body, headers });
}

describe("bounded JSON body", () => {
  it("accepts JSON with a charset parameter and exactly the byte limit", async () => {
    const body = '{"name":"Şifre🔐"}';
    expect(await readJsonBody(request(body, { "content-type": "Application/JSON; charset=utf-8" }), new TextEncoder().encode(body).length)).toEqual({ name: "Şifre🔐" });
  });

  it.each(["", "text/plain", "text/plain; application/json"])("rejects content type %j", async (contentType) => {
    await expect(readJsonBody(request("{}", { "content-type": contentType }), 100)).rejects.toMatchObject({ status: 415 });
  });

  it.each(["", "{broken", "undefined"])("rejects malformed JSON %j", async (body) => {
    await expect(readJsonBody(request(body), 100)).rejects.toMatchObject({ status: 400 });
  });

  it("checks bytes rather than JavaScript string length", async () => {
    const body = '"🔐🔐"';
    expect(body.length).toBe(6);
    await expect(readJsonBody(request(body), 6)).rejects.toMatchObject({ status: 413 });
  });

  it("rejects oversized Content-Length before pulling the body", async () => {
    await expect(readJsonBody(request("{}", { "content-type": "application/json", "content-length": "99999" }), 100)).rejects.toMatchObject({ status: 413 });
  });

  it("cancels an overflowing chunked stream without Content-Length", async () => {
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) { controller.enqueue(new Uint8Array(8)); },
      cancel() { cancelled = true; },
    });
    const req = new Request("https://sofo.test/api", {
      method: "POST", headers: { "content-type": "application/json" }, body: stream, duplex: "half",
    } as RequestInit & { duplex: "half" });
    await expect(readJsonBody(req, 10)).rejects.toMatchObject({ status: 413 });
    expect(cancelled).toBe(true);
  });

  it("decodes UTF-8 split across chunks", async () => {
    const bytes = new TextEncoder().encode('{"value":"🔐"}');
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      },
    });
    const req = new Request("https://sofo.test/api", {
      method: "POST", headers: { "content-type": "application/json" }, body: stream, duplex: "half",
    } as RequestInit & { duplex: "half" });
    expect(await readJsonBody(req, 100)).toEqual({ value: "🔐" });
  });

  it("turns a broken body stream into a client error", async () => {
    const stream = new ReadableStream<Uint8Array>({ start(controller) { controller.error(new Error("connection closed")); } });
    const req = new Request("https://sofo.test/api", {
      method: "POST", headers: { "content-type": "application/json" }, body: stream, duplex: "half",
    } as RequestInit & { duplex: "half" });
    await expect(readJsonBody(req, 100)).rejects.toMatchObject({ status: 400 });
  });
});
