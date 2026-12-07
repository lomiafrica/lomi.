import { Redis } from "ioredis";
import type { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  type McpSessionRegistry,
  type MerchantAccessLevel,
  type SessionRegistryEntry,
} from "./session-registry.js";

/**
 * Redis-backed session registry. Transports live in process memory (an HTTP
 * stream can only be served by the instance that created it), but the session
 * cap, the per-credential (fingerprint) cap, and the per-IP cap are enforced
 * against shared Redis sets, so they stay correct when the MCP service runs
 * more than one replica. Without Redis each replica only sees its own
 * sessions and the "8 sessions per credential / 20 per IP" limits become
 * per-instance, allowing a single credential to open maxSessionsPerKey *
 * replicas sessions.
 *
 * Key layout (all keys expire with the session TTL):
 *   lomi_mcp:sessions        SET of all live session ids (global cap)
 *   lomi_mcp:session:<id>    JSON metadata (binding recovery after restart)
 *   lomi_mcp:fp:<fingerprint> SET of session ids sharing a credential
 *   lomi_mcp:ip:<ip>         SET of session ids from one client IP
 */
const SESSIONS_KEY = "lomi_mcp:sessions";
const sessionKey = (id: string) => `lomi_mcp:session:${id}`;
const fpKey = (fingerprint: string) => `lomi_mcp:fp:${fingerprint}`;
const ipKey = (clientIp: string) => `lomi_mcp:ip:${clientIp}`;

type SessionMeta = Omit<SessionRegistryEntry, "transport">;

export class RedisMcpSessionRegistry implements McpSessionRegistry {
  private readonly transports = new Map<
    string,
    StreamableHTTPServerTransport
  >();
  private readonly meta = new Map<string, SessionMeta>();
  private pruneTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly redis: Redis,
    private readonly maxSessions: number,
    private readonly ttlMs: number,
    private readonly maxSessionsPerKey: number = 8,
    private readonly maxSessionsPerIp: number = 20,
  ) {}

  get size(): number {
    // Local view only; the shared total is what canAcceptSessionFor reports.
    return this.transports.size;
  }

  startPeriodicPrune(intervalMs: number = 60_000): void {
    if (this.pruneTimer) return;
    this.pruneTimer = setInterval(() => {
      void this.pruneShared();
    }, intervalMs);
    if (typeof this.pruneTimer.unref === "function") {
      this.pruneTimer.unref();
    }
  }

  stopPeriodicPrune(): void {
    if (this.pruneTimer) {
      clearInterval(this.pruneTimer);
      this.pruneTimer = null;
    }
  }

  touch(sessionId: string, now: number = Date.now()): void {
    const m = this.meta.get(sessionId);
    if (m) m.lastActivity = now;
  }

  updateMerchantApiKey(sessionId: string, apiKey: string | null): void {
    const m = this.meta.get(sessionId);
    if (!m || !apiKey) return;
    m.merchantApiKey = apiKey;
  }

  updateMerchantAccessLevel(
    sessionId: string,
    accessLevel: MerchantAccessLevel,
  ): void {
    const m = this.meta.get(sessionId);
    if (!m) return;
    m.merchantAccessLevel = accessLevel;
  }

  getMerchantAccessLevel(sessionId: string): MerchantAccessLevel {
    return this.meta.get(sessionId)?.merchantAccessLevel ?? "full";
  }

  updateMerchantAllowedTools(
    sessionId: string,
    allowedTools: string[] | null,
  ): void {
    const m = this.meta.get(sessionId);
    if (!m) return;
    m.merchantAllowedTools = allowedTools;
  }

  getMerchantAllowedTools(sessionId: string): string[] | null {
    return this.meta.get(sessionId)?.merchantAllowedTools ?? null;
  }

  updateProvisioningApiKey(sessionId: string, apiKey: string | null): void {
    const m = this.meta.get(sessionId);
    if (!m || !apiKey) return;
    m.provisioningApiKey = apiKey;
  }

  getProvisioningApiKey(sessionId: string): string | null {
    return this.meta.get(sessionId)?.provisioningApiKey ?? null;
  }

  updatePartnerApiKey(sessionId: string, apiKey: string | null): void {
    const m = this.meta.get(sessionId);
    if (!m || !apiKey) return;
    m.partnerApiKey = apiKey;
  }

  getPartnerApiKey(sessionId: string): string | null {
    return this.meta.get(sessionId)?.partnerApiKey ?? null;
  }

  getMerchantApiKey(sessionId: string): string | null {
    return this.meta.get(sessionId)?.merchantApiKey ?? null;
  }

  async canAcceptSessionFor(
    fingerprint: string | null,
    clientIp: string | null,
    now: number = Date.now(),
  ): Promise<
    { ok: true } | { ok: false; reason: "max_sessions" | "max_per_key" | "max_per_ip" }
  > {
    // Drop locally-dead sessions first so their shared slots free up.
    this.pruneLocal(now);

    const [total, perKey, perIp] = await Promise.all([
      this.redis.scard(SESSIONS_KEY),
      fingerprint
        ? this.redis.scard(fpKey(fingerprint))
        : Promise.resolve(0),
      clientIp ? this.redis.scard(ipKey(clientIp)) : Promise.resolve(0),
    ]);
    if (total >= this.maxSessions) {
      return { ok: false, reason: "max_sessions" };
    }
    if (fingerprint && perKey >= this.maxSessionsPerKey) {
      return { ok: false, reason: "max_per_key" };
    }
    if (clientIp && perIp >= this.maxSessionsPerIp) {
      return { ok: false, reason: "max_per_ip" };
    }
    return { ok: true };
  }

  drop(sessionId: string): void {
    const transport = this.transports.get(sessionId);
    const m = this.meta.get(sessionId);
    if (transport) {
      void transport.close();
      this.transports.delete(sessionId);
    }
    this.meta.delete(sessionId);
    const ttlSec = Math.ceil(this.ttlMs / 1000);
    const pipeline = this.redis
      .multi()
      .del(sessionKey(sessionId))
      .srem(SESSIONS_KEY, sessionId);
    if (m?.credentialFingerprint) {
      pipeline.srem(fpKey(m.credentialFingerprint), sessionId);
    }
    if (m?.clientIp) {
      pipeline.srem(ipKey(m.clientIp), sessionId);
    }
    pipeline.exec().catch(() => undefined);
  }

  has(sessionId: string): boolean {
    return this.transports.has(sessionId);
  }

  get(sessionId: string): SessionRegistryEntry | undefined {
    const transport = this.transports.get(sessionId);
    const m = this.meta.get(sessionId);
    if (!transport || !m) return undefined;
    return { ...m, transport };
  }

  attachSession(
    sessionId: string,
    transport: StreamableHTTPServerTransport,
    merchantApiKey: string | null,
    provisioningApiKey: string | null = null,
    merchantAccessLevel: MerchantAccessLevel = "full",
    partnerApiKey: string | null = null,
    credentialFingerprint: string | null = null,
    clientIp: string | null = null,
    merchantAllowedTools: string[] | null = null,
  ): void {
    const m: SessionMeta = {
      merchantApiKey,
      provisioningApiKey,
      partnerApiKey,
      merchantAccessLevel,
      merchantAllowedTools,
      credentialFingerprint,
      clientIp,
      lastActivity: Date.now(),
    };
    this.transports.set(sessionId, transport);
    this.meta.set(sessionId, m);
    transport.onclose = () => {
      this.drop(sessionId);
    };
    void this.shareSession(sessionId, m);
  }

  private async shareSession(
    sessionId: string,
    m: SessionMeta,
  ): Promise<void> {
    const ttlSec = Math.ceil(this.ttlMs / 1000);
    const pipeline = this.redis
      .multi()
      .set(sessionKey(sessionId), JSON.stringify(m), "EX", ttlSec)
      .sadd(SESSIONS_KEY, sessionId)
      .pexpire(SESSIONS_KEY, ttlMsToMax(ttlSec));
    if (m.credentialFingerprint) {
      pipeline
        .sadd(fpKey(m.credentialFingerprint), sessionId)
        .pexpire(fpKey(m.credentialFingerprint), ttlMsToMax(ttlSec));
    }
    if (m.clientIp) {
      pipeline
        .sadd(ipKey(m.clientIp), sessionId)
        .pexpire(ipKey(m.clientIp), ttlMsToMax(ttlSec));
    }
    await pipeline.exec().catch(() => undefined);
  }

  /**
   * Close idle local transports whose shared key already expired, so a
   * replica that lost a session to TTL frees its memory promptly.
   */
  private pruneLocal(now: number = Date.now()): void {
    for (const [id, m] of this.meta) {
      if (now - m.lastActivity > this.ttlMs) {
        this.drop(id);
      }
    }
  }

  private async pruneShared(): Promise<void> {
    try {
      const ids = await this.redis.smembers(SESSIONS_KEY);
      await Promise.all(
        ids.map(async (id) => {
          if (this.transports.has(id)) {
            // Still live here: refresh the shared expiry so an active
            // session is not reaped by another replica's prune.
            await this.redis
              .pexpire(SESSIONS_KEY, ttlMsToMax(Math.ceil(this.ttlMs / 1000)))
              .catch(() => undefined);
            return;
          }
          const raw = await this.redis.get(sessionKey(id)).catch(() => null);
          if (!raw) return;
          const m = JSON.parse(raw) as SessionMeta;
          if (Date.now() - m.lastActivity > this.ttlMs) {
            this.drop(id);
          }
        }),
      );
    } catch {
      // Best-effort housekeeping; the next tick retries.
    }
  }
}

/** Session-set TTL is the session TTL plus a margin for clock skew. */
function ttlMsToMax(ttlSec: number): number {
  return ttlSec * 1000 * 3;
}
