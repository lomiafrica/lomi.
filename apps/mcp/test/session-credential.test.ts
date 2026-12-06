import { describe, expect, it } from "vitest";
import {
  fingerprintSessionCredential,
  fingerprintsEqual,
  generateMcpSessionId,
  sessionFingerprintMatches,
} from "../src/session-credential.js";

describe("session credential fingerprints", () => {
  it("binds guest sessions to the high-entropy session token, surviving rotating edge IPs", () => {
    const sid = generateMcpSessionId();
    expect(sid.length).toBeGreaterThanOrEqual(40);

    const a = fingerprintSessionCredential({
      guest: true,
      sessionId: sid,
      clientIp: "1.1.1.1",
      merchantKey: "lomi_sk_test_a",
      provisioningKey: null,
      partnerKey: null,
      oauthToken: null,
    });
    const sameSessionDifferentEdgeIp = fingerprintSessionCredential({
      guest: true,
      sessionId: sid,
      clientIp: "8.8.8.8",
      merchantKey: null,
      provisioningKey: null,
      partnerKey: null,
      oauthToken: null,
    });
    const otherSession = fingerprintSessionCredential({
      guest: true,
      sessionId: generateMcpSessionId(),
      clientIp: "1.1.1.1",
      merchantKey: null,
      provisioningKey: null,
      partnerKey: null,
      oauthToken: null,
    });
    expect(fingerprintsEqual(a, sameSessionDifferentEdgeIp)).toBe(true);
    expect(fingerprintsEqual(a, otherSession)).toBe(false);
  });

  it("domain-separates guest sessions from authenticated sessions", () => {
    const sid = generateMcpSessionId();
    const guestFp = fingerprintSessionCredential({
      guest: true,
      sessionId: sid,
      clientIp: "1.1.1.1",
      merchantKey: "lomi_sk_test_a",
      provisioningKey: null,
      partnerKey: null,
      oauthToken: null,
    });
    const authFp = fingerprintSessionCredential({
      guest: false,
      sessionId: sid,
      clientIp: "1.1.1.1",
      merchantKey: "lomi_sk_test_a",
      provisioningKey: null,
      partnerKey: null,
      oauthToken: null,
    });
    expect(fingerprintsEqual(guestFp, authFp)).toBe(false);
  });

  it("binds authenticated sessions to the presented secret", () => {
    const a = fingerprintSessionCredential({
      guest: false,
      clientIp: "1.1.1.1",
      merchantKey: "lomi_sk_test_a",
      provisioningKey: null,
      partnerKey: null,
      oauthToken: null,
    });
    const b = fingerprintSessionCredential({
      guest: false,
      clientIp: "9.9.9.9",
      merchantKey: "lomi_sk_test_a",
      provisioningKey: null,
      partnerKey: null,
      oauthToken: null,
    });
    const otherKey = fingerprintSessionCredential({
      guest: false,
      clientIp: "1.1.1.1",
      merchantKey: "lomi_sk_test_b",
      provisioningKey: null,
      partnerKey: null,
      oauthToken: null,
    });
    expect(fingerprintsEqual(a, b)).toBe(true);
    expect(fingerprintsEqual(a, otherKey)).toBe(false);
    expect(sessionFingerprintMatches(a, b)).toBe(true);
    expect(sessionFingerprintMatches(null, a)).toBe(false);
    expect(sessionFingerprintMatches(undefined, a)).toBe(false);
  });
});
