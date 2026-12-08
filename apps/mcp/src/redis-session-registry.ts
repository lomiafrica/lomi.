import type { Redis } from "ioredis";
import type { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isFunction, isNumber } from "@lomi./shared";
import {
  type McpSessionRegistry,
  type MerchantAccessLevel,
  type SessionRegistryEntry,
} from "./session-registry.js";

/**
 * Redis-backed session registry. Transports and credentials stay strictly in
 * process memory (an HTTP stream can only be served by the instance that
 * created it, and plaintext API keys are never written to Redis). Only
 * session IDs and their expiry timestamps are shared in Redis Sorted Sets so
 * the global, per-credential (fingerprint), and per-IP caps hold across
 * replicas.
 *
 * Key layout (Sorted Sets scored by expiry epoch ms):
 *   lomi_mcp:sessions         ZSET  member=sessionId  score=expiresAtMs
 *   lomi_mcp:fp:<fingerprint> ZSET  member=sessionId  score=expiresAtMs
 *   lomi_mcp:ip:<ip>          ZSET  member=sessionId  score=expiresAtMs
 */
const SESSIONS_KEY = "lomi_mcp:sessions";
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
      const now = Date.now();
      this.pruneLocal(now);
      void this.pruneShared(now);
    }, intervalMs);
    if (isFunction(this.pruneTimer.unref)) {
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
    if (!m) return;
    m.lastActivity = now;
    void this.shareSessionSlot(
      sessionId,
      m.credentialFingerprint,
      m.clientIp,
      now,
    );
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
    | { ok: true }
    | { ok: false; reason: "max_sessions" | "max_per_key" | "max_per_ip" }
  > {
    // Drop locally-dead sessions first so their shared slots free up.
    this.pruneLocal(now);

    try {
      const pipeline = this.redis
        .multi()
        .zremrangebyscore(SESSIONS_KEY, "-inf", now)
        .zcard(SESSIONS_KEY);
      if (fingerprint) {
        pipeline
          .zremrangebyscore(fpKey(fingerprint), "-inf", now)
          .zcard(fpKey(fingerprint));
      }
      if (clientIp) {
        pipeline
          .zremrangebyscore(ipKey(clientIp), "-inf", now)
          .zcard(ipKey(clientIp));
      }

      const results = await pipeline.exec();
      if (!results) {
        return this.canAcceptLocal(fingerprint, clientIp);
      }

      let cursor = 0;
      const total = readZcardResult(results, cursor + 1);
      cursor += 2;
      const perKey = fingerprint
        ? readZcardResult(results, (cursor += 2) - 1)
        : 0;
      const perIp = clientIp ? readZcardResult(results, (cursor += 2) - 1) : 0;

      if (total === null || perKey === null || perIp === null) {
        return this.canAcceptLocal(fingerprint, clientIp);
      }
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
    } catch {
      // Degrade gracefully to local caps if Redis is temporarily unreachable.
      return this.canAcceptLocal(fingerprint, clientIp);
    }
  }

  drop(sessionId: string): void {
    const transport = this.transports.get(sessionId);
    const m = this.meta.get(sessionId);
    if (transport) {
      void transport.close();
      this.transports.delete(sessionId);
    }
    this.meta.delete(sessionId);
    const pipeline = this.redis.multi().zrem(SESSIONS_KEY, sessionId);
    if (m?.credentialFingerprint) {
      pipeline.zrem(fpKey(m.credentialFingerprint), sessionId);
    }
    if (m?.clientIp) {
      pipeline.zrem(ipKey(m.clientIp), sessionId);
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
    const now = Date.now();
    const m: SessionMeta = {
      merchantApiKey,
      provisioningApiKey,
      partnerApiKey,
      merchantAccessLevel,
      merchantAllowedTools,
      credentialFingerprint,
      clientIp,
      lastActivity: now,
    };
    this.transports.set(sessionId, transport);
    this.meta.set(sessionId, m);
    transport.onclose = () => {
      this.drop(sessionId);
    };
    void this.shareSessionSlot(sessionId, credentialFingerprint, clientIp, now);
  }

  private async shareSessionSlot(
    sessionId: string,
    fingerprint: string | null,
    clientIp: string | null,
    now: number,
  ): Promise<void> {
    const expiresAt = now + this.ttlMs;
    const keyTtlMs = keyExpiryMs(this.ttlMs);
    const pipeline = this.redis
      .multi()
      .zadd(SESSIONS_KEY, expiresAt, sessionId)
      .pexpire(SESSIONS_KEY, keyTtlMs);
    if (fingerprint) {
      pipeline
        .zadd(fpKey(fingerprint), expiresAt, sessionId)
        .pexpire(fpKey(fingerprint), keyTtlMs);
    }
    if (clientIp) {
      pipeline
        .zadd(ipKey(clientIp), expiresAt, sessionId)
        .pexpire(ipKey(clientIp), keyTtlMs);
    }
    await pipeline.exec().catch(() => undefined);
  }

  private canAcceptLocal(
    fingerprint: string | null,
    clientIp: string | null,
  ):
    | { ok: true }
    | { ok: false; reason: "max_sessions" | "max_per_key" | "max_per_ip" } {
    if (this.meta.size >= this.maxSessions) {
      return { ok: false, reason: "max_sessions" };
    }
    if (fingerprint) {
      let byKey = 0;
      for (const m of this.meta.values()) {
        if (m.credentialFingerprint === fingerprint) byKey += 1;
      }
      if (byKey >= this.maxSessionsPerKey) {
        return { ok: false, reason: "max_per_key" };
      }
    }
    if (clientIp) {
      let byIp = 0;
      for (const m of this.meta.values()) {
        if (m.clientIp === clientIp) byIp += 1;
      }
      if (byIp >= this.maxSessionsPerIp) {
        return { ok: false, reason: "max_per_ip" };
      }
    }
    return { ok: true };
  }

  /**
   * Close idle local transports past TTL so their memory and shared slots free
   * up promptly.
   */
  private pruneLocal(now: number = Date.now()): void {
    for (const [id, m] of this.meta) {
      if (now - m.lastActivity > this.ttlMs) {
        this.drop(id);
      }
    }
  }

  private async pruneShared(now: number = Date.now()): Promise<void> {
    try {
      await this.redis.zremrangebyscore(SESSIONS_KEY, "-inf", now);
    } catch {
      // Best-effort housekeeping; canAcceptSessionFor also sweeps on read.
    }
  }
}

function readZcardResult(
  results: Array<[Error | null, unknown]>,
  index: number,
): number | null {
  const entry = results[index];
  if (!entry || entry[0] !== null || !isNumber(entry[1])) {
    return null;
  }
  return entry[1];
}

/** Key TTL exceeds session TTL so sorted sets expire automatically when idle. */
function keyExpiryMs(ttlMs: number): number {
  return Math.max(ttlMs * 2, ttlMs + 60_000);
}
