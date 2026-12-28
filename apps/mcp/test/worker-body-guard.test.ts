import { describe, expect, it } from "vitest";

import {
  guardMcpPostBody,
  MCP_MAX_BATCH_MESSAGES,
} from "../src/worker/body-guard.js";

const URL_MCP = "https://mcp.lomi.africa/mcp";

function post(body: BodyInit, headers: Record<string, string> = {}): Request {
  return new Request(URL_MCP, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body,
  });
}

describe("guardMcpPostBody", () => {
  it("passes a normal POST through with the same body", async () => {
    const payload = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" });
    const out = await guardMcpPostBody(post(payload));
    expect(out).toBeInstanceOf(Request);
    expect(await (out as Request).text()).toBe(payload);
  });

  it("leaves non-POST requests alone", async () => {
    const req = new Request(URL_MCP, { method: "GET" });
    expect(await guardMcpPostBody(req)).toBe(req);
  });

  it("rejects a declared Content-Length over the cap with 413", async () => {
    const out = await guardMcpPostBody(
      post("{}", { "content-length": String(2 * 1024 * 1024) }),
    );
    expect(out).toBeInstanceOf(Response);
    expect((out as Response).status).toBe(413);
  });

  it("rejects an oversized streamed body without Content-Length", async () => {
    const big = new Uint8Array(1024 * 1024 + 1).fill(32);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(big);
        controller.close();
      },
    });
    const req = new Request(URL_MCP, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: stream,
      // @ts-expect-error duplex is required for stream bodies
      duplex: "half",
    });
    req.headers.delete("content-length");
    const out = await guardMcpPostBody(req);
    expect(out).toBeInstanceOf(Response);
    expect((out as Response).status).toBe(413);
  });

  it("rejects a batch larger than the cap", async () => {
    const batch = Array.from({ length: MCP_MAX_BATCH_MESSAGES + 1 }, (_, i) => ({
      jsonrpc: "2.0",
      id: i,
      method: "ping",
    }));
    const out = await guardMcpPostBody(post(JSON.stringify(batch)));
    expect(out).toBeInstanceOf(Response);
    expect((out as Response).status).toBe(400);
  });

  it("lets invalid JSON through for the transport to reject", async () => {
    const out = await guardMcpPostBody(post("{not json"));
    expect(out).toBeInstanceOf(Request);
  });
});
