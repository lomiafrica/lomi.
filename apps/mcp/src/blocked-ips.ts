import type { NextFunction, Request, Response } from "express";

const EXEMPT_PATHS = new Set(["/health", "/ready"]);
const DEFAULT_GUEST_BOOTSTRAP_PER_IP_PER_DAY = 3;
const MAX_TRACKED_QUOTA_ENTRIES = 10_000;

function normalizeIp(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed.startsWith("::ffff:")) {
    return trimmed.slice("::ffff:".length);
  }
  return trimmed;
}

export function parseBlockedClientIps(raw: string | undefined): Set<string> {
  if (!raw) return new Set();
  const ips = new Set<string>();
  for (const token of raw.split(/[\s,]+/)) {
    const normalized = normalizeIp(token);
    if (normalized) {
      ips.add(normalized);
    }
  }
  return ips;
}

export function isBlockedClientIp(
  ip: string,
  blocked: ReadonlySet<string>,
): boolean {
  if (blocked.size === 0) return false;
  const normalized = normalizeIp(ip);
  return normalized !== null && blocked.has(normalized);
}

export function createMcpBlockedIpsMiddleware(
  resolveIp: (req: Request) => string,
  env: NodeJS.ProcessEnv = process.env,
) {
  let cachedRaw: string | undefined;
  let cachedSet: Set<string> = new Set();

  const currentBlockedSet = (): ReadonlySet<string> => {
    const raw = env.BLOCKED_CLIENT_IPS;
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSet = parseBlockedClientIps(raw);
    }
    return cachedSet;
  };

  return (req: Request, res: Response, next: NextFunction): void => {
    const path = (req.path ?? req.url ?? "").split("?")[0];
    if (EXEMPT_PATHS.has(path)) {
      next();
      return;
    }

    const blocked = currentBlockedSet();
    if (blocked.size === 0) {
      next();
      return;
    }

    if (!isBlockedClientIp(resolveIp(req), blocked)) {
      next();
      return;
    }

    res.status(403).json({
      jsonrpc: "2.0",
      error: {
        code: -32001,
        message: "Access denied",
      },
      id: null,
    });
  };
}

function readGuestBootstrapDailyLimit(
  env: NodeJS.ProcessEnv = process.env,
): number {
  const raw = env.LOMI_MCP_GUEST_BOOTSTRAP_PER_IP_PER_DAY?.trim();
  if (!raw) return DEFAULT_GUEST_BOOTSTRAP_PER_IP_PER_DAY;
  if (!/^\d+$/.test(raw)) return DEFAULT_GUEST_BOOTSTRAP_PER_IP_PER_DAY;
  return Number.parseInt(raw, 10);
}

const guestBootstrapCounts = new Map<string, number>();

export function resetGuestBootstrapQuotaForTests(): void {
  guestBootstrapCounts.clear();
}

/**
 * Enforces a per-caller-IP daily cap on `lomi_register_agent` over hosted HTTP
 * MCP so callers cannot bypass the upstream API's per-IP limits by proxying
 * through the hosted MCP server's egress IP.
 */
export function consumeGuestBootstrapQuota(
  ip: string,
  env: NodeJS.ProcessEnv = process.env,
  now: Date = new Date(),
): { ok: true } | { ok: false; limit: number } {
  const limit = readGuestBootstrapDailyLimit(env);
  if (limit <= 0) return { ok: true };

  const normalized = normalizeIp(ip) ?? "unknown";
  const utcDay = now.toISOString().slice(0, 10);
  const key = `${normalized}:${utcDay}`;

  if (guestBootstrapCounts.size >= MAX_TRACKED_QUOTA_ENTRIES) {
    for (const existingKey of guestBootstrapCounts.keys()) {
      if (!existingKey.endsWith(`:${utcDay}`)) {
        guestBootstrapCounts.delete(existingKey);
      }
    }
    if (guestBootstrapCounts.size >= MAX_TRACKED_QUOTA_ENTRIES) {
      guestBootstrapCounts.clear();
    }
  }

  const current = guestBootstrapCounts.get(key) ?? 0;
  if (current >= limit) {
    return { ok: false, limit };
  }
  guestBootstrapCounts.set(key, current + 1);
  return { ok: true };
}
