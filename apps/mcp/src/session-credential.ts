import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const SESSION_FINGERPRINT_DOMAIN = "lomi-mcp-session-fingerprint-v1";

/**
 * Fingerprint high-entropy API keys and OAuth tokens for session binding.
 * Uses domain-separated HMAC-SHA256 rather than a password KDF because inputs
 * are high-entropy machine credentials and a slow KDF per request would be a
 * CPU exhaustion vector.
 */
export function hashSessionMaterial(value: string): string {
  return createHmac("sha256", SESSION_FINGERPRINT_DOMAIN)
    .update(value)
    .digest("hex");
}

/** Generate a 256-bit cryptographically random MCP session ID / capability token. */
export function generateMcpSessionId(): string {
  return randomBytes(32).toString("base64url");
}

export function fingerprintsEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Fail closed when a bound session has no fingerprint. */
export function sessionFingerprintMatches(
  boundFingerprint: string | null | undefined,
  presented: string,
): boolean {
  if (!boundFingerprint) return false;
  return fingerprintsEqual(presented, boundFingerprint);
}

/**
 * Bind an MCP HTTP session to the transport credential that created it.
 *
 * Guest `/mcp/guest` sessions bind to the 256-bit `Mcp-Session-Id` bearer
 * token (NOT the client IP, which rotates behind Railway/CDN proxies and NAT).
 * Authenticated `/mcp` sessions bind to the OAuth token or API key, which the
 * transport gate requires on every request.
 */
export function fingerprintSessionCredential(input: {
  guest: boolean;
  sessionId?: string | null;
  clientIp: string;
  merchantKey: string | null;
  provisioningKey: string | null;
  partnerKey: string | null;
  oauthToken: string | null;
}): string {
  if (input.guest) {
    if (input.sessionId) {
      return hashSessionMaterial(`guest-session:${input.sessionId}`);
    }
    return hashSessionMaterial("guest-session:bootstrap");
  }
  const material =
    input.oauthToken ||
    input.merchantKey ||
    input.provisioningKey ||
    input.partnerKey;
  if (material) {
    return hashSessionMaterial(material);
  }
  return hashSessionMaterial(`unauth:${input.clientIp}`);
}
