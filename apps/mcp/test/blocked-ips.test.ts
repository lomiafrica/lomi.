import { afterEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
import {
  consumeGuestBootstrapQuota,
  createMcpBlockedIpsMiddleware,
  isBlockedClientIp,
  parseBlockedClientIps,
  resetGuestBootstrapQuotaForTests,
} from "../src/blocked-ips.js";

describe("MCP blocked IPs and guest bootstrap quota", () => {
  afterEach(() => {
    resetGuestBootstrapQuotaForTests();
  });

  it("parses comma/whitespace IP lists and normalizes ::ffff: prefix", () => {
    const blocked = parseBlockedClientIps(
      "198.51.100.10, ::ffff:203.0.113.7\n192.0.2.5",
    );
    expect(isBlockedClientIp("198.51.100.10", blocked)).toBe(true);
    expect(isBlockedClientIp("::ffff:198.51.100.10", blocked)).toBe(true);
    expect(isBlockedClientIp("203.0.113.7", blocked)).toBe(true);
    expect(isBlockedClientIp("192.0.2.5", blocked)).toBe(true);
    expect(isBlockedClientIp("192.0.2.99", blocked)).toBe(false);
  });

  it("rejects blocked IPs with 403 while keeping /health and /ready exempt", () => {
    const env: NodeJS.ProcessEnv = { BLOCKED_CLIENT_IPS: "198.51.100.42" };
    const middleware = createMcpBlockedIpsMiddleware(
      () => "198.51.100.42",
      env,
    );
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const next = vi.fn();
    const res = Object.assign(Object.create(null), { status });

    middleware(
      // SAFETY: test double supplies only the properties read by the middleware.
      { path: "/mcp/guest", url: "/mcp/guest" } as Request,
      // SAFETY: test double supplies only status().json() used by the middleware.
      res as Response,
      next,
    );
    expect(next).not.toHaveBeenCalled();
    expect(status).toHaveBeenCalledWith(403);

    middleware(
      // SAFETY: test double supplies only the properties read by the middleware.
      { path: "/health", url: "/health" } as Request,
      // SAFETY: test double supplies only status().json() used by the middleware.
      res as Response,
      next,
    );
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("enforces per-IP daily guest bootstrap quota and resets on a new UTC day", () => {
    const day1 = new Date("2026-12-14T10:00:00Z");
    const day2 = new Date("2026-12-15T00:01:00Z");
    const env: NodeJS.ProcessEnv = {
      LOMI_MCP_GUEST_BOOTSTRAP_PER_IP_PER_DAY: "2",
    };

    expect(consumeGuestBootstrapQuota("198.51.100.42", env, day1)).toEqual({
      ok: true,
    });
    expect(consumeGuestBootstrapQuota("198.51.100.42", env, day1)).toEqual({
      ok: true,
    });
    expect(consumeGuestBootstrapQuota("198.51.100.42", env, day1)).toEqual({
      ok: false,
      limit: 2,
    });
    expect(consumeGuestBootstrapQuota("203.0.113.5", env, day1)).toEqual({
      ok: true,
    });
    expect(consumeGuestBootstrapQuota("198.51.100.42", env, day2)).toEqual({
      ok: true,
    });
  });
});
