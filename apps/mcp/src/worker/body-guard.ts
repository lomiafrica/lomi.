import { mcpMaxBodyBytes } from "../env-config.js";
import type { JsonValue } from "@lomi./shared";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id",
} as const;

function jsonRpcError(status: number, code: number, message: string): Response {
  const body: JsonValue = { jsonrpc: "2.0", error: { code, message }, id: null };
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
    },
  });
}

/** Max JSON-RPC messages accepted in one batched POST. */
export const MCP_MAX_BATCH_MESSAGES = 20;

/**
 * Read a POST body with a hard byte cap, counting actual bytes so a missing
 * or false Content-Length (chunked upload) cannot bypass the limit.
 * Returns the bytes, or null when the body exceeds `limit`.
 */
async function readBodyWithLimit(
  request: Request,
  limit: number,
): Promise<Uint8Array | null> {
  const declared = Number.parseInt(
    request.headers.get("content-length") ?? "",
    10,
  );
  if (Number.isFinite(declared) && declared > limit) return null;
  if (!request.body) return new Uint8Array(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/**
 * Enforce the body size cap and batch cap on MCP transport POSTs before the
 * agents SDK parses the body. Returns a replacement request carrying the
 * buffered body, or an error Response.
 */
export async function guardMcpPostBody(
  request: Request,
): Promise<Request | Response> {
  if (request.method !== "POST") return request;
  const limit = mcpMaxBodyBytes();
  const bytes = await readBodyWithLimit(request, limit);
  if (bytes === null) {
    return jsonRpcError(
      413,
      -32000,
      `Request body too large. Maximum size is ${limit} bytes`,
    );
  }
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (Array.isArray(parsed) && parsed.length > MCP_MAX_BATCH_MESSAGES) {
      return jsonRpcError(
        400,
        -32600,
        `Too many messages in batch. Maximum is ${MCP_MAX_BATCH_MESSAGES}`,
      );
    }
  } catch {
    // Not JSON: let the transport return its own parse error.
  }
  return new Request(request.url, {
    method: request.method,
    headers: request.headers,
    body: bytes.buffer as ArrayBuffer,
  });
}
