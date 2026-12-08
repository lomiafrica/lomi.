import type { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

import { isFunction } from "@lomi./shared";

export type MerchantAccessLevel = "read" | "write" | "full";

export type SessionRegistryEntry = {
  transport: StreamableHTTPServerTransport;
  lastActivity: number;
  merchantApiKey: string | null;
  provisioningApiKey: string | null;
  partnerApiKey: string | null;
  merchantAccessLevel: MerchantAccessLevel;
  merchantAllowedTools: string[] | null;
  credentialFingerprint: string | null;
  clientIp: string | null;
};

/**
 * Storage for streamable MCP HTTP sessions. All lookups are async so the
 * same interface is served by the in-memory registry (single instance) and
 * the Redis-backed registry (shared per-credential/per-IP session caps and
 * bindings across replicas; see redis-session-registry.ts). Transports are
 * always process-local; only session metadata and counts are shared.
 */
export interface McpSessionRegistry {
  readonly size: number;
  startPeriodicPrune(intervalMs?: number): void;
  stopPeriodicPrune(): void;
  touch(sessionId: string, now?: number): void;
  updateMerchantApiKey(sessionId: string, apiKey: string | null): void;
  updateMerchantAccessLevel(
    sessionId: string,
    accessLevel: MerchantAccessLevel,
  ): void;
  getMerchantAccessLevel(sessionId: string): MerchantAccessLevel;
  updateMerchantAllowedTools(
    sessionId: string,
    allowedTools: string[] | null,
  ): void;
  getMerchantAllowedTools(sessionId: string): string[] | null;
  updateProvisioningApiKey(sessionId: string, apiKey: string | null): void;
  getProvisioningApiKey(sessionId: string): string | null;
  updatePartnerApiKey(sessionId: string, apiKey: string | null): void;
  getPartnerApiKey(sessionId: string): string | null;
  getMerchantApiKey(sessionId: string): string | null;
  /**
   * Async because the Redis-backed implementation counts live sessions across
   * replicas. Every other method reads the process-local mirror and is sync.
   */
  canAcceptSessionFor(
    fingerprint: string | null,
    clientIp: string | null,
    now?: number,
  ): Promise<
    | { ok: true }
    | { ok: false; reason: "max_sessions" | "max_per_key" | "max_per_ip" }
  >;
  drop(sessionId: string): void;
  has(sessionId: string): boolean;
  get(sessionId: string): SessionRegistryEntry | undefined;
  attachSession(
    sessionId: string,
    transport: StreamableHTTPServerTransport,
    merchantApiKey: string | null,
    provisioningApiKey?: string | null,
    merchantAccessLevel?: MerchantAccessLevel,
    partnerApiKey?: string | null,
    credentialFingerprint?: string | null,
    clientIp?: string | null,
    merchantAllowedTools?: string[] | null,
  ): void;
}

/**
 * Bounded in-memory registry for streamable MCP HTTP sessions.
 */
export class InMemoryMcpSessionRegistry implements McpSessionRegistry {
  private readonly sessions = new Map<string, SessionRegistryEntry>();
  private pruneTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly maxSessions: number,
    private readonly ttlMs: number,
    private readonly maxSessionsPerKey: number = 8,
    private readonly maxSessionsPerIp: number = 20,
  ) {}

  get size(): number {
    return this.sessions.size;
  }

  /** Start periodic idle session eviction (call once at HTTP server startup). */
  startPeriodicPrune(intervalMs: number = 60_000): void {
    if (this.pruneTimer) return;
    this.pruneTimer = setInterval(() => {
      this.prune();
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

  /** Remove idle sessions past TTL; closes transports. */
  prune(now: number = Date.now()): void {
    for (const [id, entry] of this.sessions) {
      if (now - entry.lastActivity > this.ttlMs) {
        void entry.transport.close();
        this.sessions.delete(id);
      }
    }
  }

  touch(sessionId: string, now: number = Date.now()): void {
    const e = this.sessions.get(sessionId);
    if (e) e.lastActivity = now;
  }

  updateMerchantApiKey(sessionId: string, apiKey: string | null): void {
    const e = this.sessions.get(sessionId);
    if (!e || !apiKey) return;
    e.merchantApiKey = apiKey;
  }

  updateMerchantAccessLevel(
    sessionId: string,
    accessLevel: MerchantAccessLevel,
  ): void {
    const e = this.sessions.get(sessionId);
    if (!e) return;
    e.merchantAccessLevel = accessLevel;
  }

  getMerchantAccessLevel(sessionId: string): MerchantAccessLevel {
    return this.sessions.get(sessionId)?.merchantAccessLevel ?? "full";
  }

  updateMerchantAllowedTools(
    sessionId: string,
    allowedTools: string[] | null,
  ): void {
    const e = this.sessions.get(sessionId);
    if (!e) return;
    e.merchantAllowedTools = allowedTools;
  }

  getMerchantAllowedTools(sessionId: string): string[] | null {
    return this.sessions.get(sessionId)?.merchantAllowedTools ?? null;
  }

  updateProvisioningApiKey(sessionId: string, apiKey: string | null): void {
    const e = this.sessions.get(sessionId);
    if (!e || !apiKey) return;
    e.provisioningApiKey = apiKey;
  }

  getProvisioningApiKey(sessionId: string): string | null {
    return this.sessions.get(sessionId)?.provisioningApiKey ?? null;
  }

  updatePartnerApiKey(sessionId: string, apiKey: string | null): void {
    const e = this.sessions.get(sessionId);
    if (!e || !apiKey) return;
    e.partnerApiKey = apiKey;
  }

  getPartnerApiKey(sessionId: string): string | null {
    return this.sessions.get(sessionId)?.partnerApiKey ?? null;
  }

  getMerchantApiKey(sessionId: string): string | null {
    return this.sessions.get(sessionId)?.merchantApiKey ?? null;
  }

  countByFingerprint(fingerprint: string): number {
    let n = 0;
    for (const entry of this.sessions.values()) {
      if (entry.credentialFingerprint === fingerprint) n += 1;
    }
    return n;
  }

  countByIp(clientIp: string): number {
    let n = 0;
    for (const entry of this.sessions.values()) {
      if (entry.clientIp === clientIp) n += 1;
    }
    return n;
  }

  async canAcceptSessionFor(
    fingerprint: string | null,
    clientIp: string | null,
    now: number = Date.now(),
  ): Promise<
    | { ok: true }
    | { ok: false; reason: "max_sessions" | "max_per_key" | "max_per_ip" }
  > {
    if (!this.canAcceptNewSession(now)) {
      return { ok: false, reason: "max_sessions" };
    }
    if (
      fingerprint &&
      this.countByFingerprint(fingerprint) >= this.maxSessionsPerKey
    ) {
      return { ok: false, reason: "max_per_key" };
    }
    if (clientIp && this.countByIp(clientIp) >= this.maxSessionsPerIp) {
      return { ok: false, reason: "max_per_ip" };
    }
    return { ok: true };
  }

  drop(sessionId: string): void {
    const entry = this.sessions.get(sessionId);
    if (!entry) return;
    void entry.transport.close();
    this.sessions.delete(sessionId);
  }

  /**
   * After prune: true if a brand-new session may be created.
   */
  canAcceptNewSession(now: number = Date.now()): boolean {
    this.prune(now);
    return this.sessions.size < this.maxSessions;
  }

  has(sessionId: string): boolean {
    return this.sessions.has(sessionId);
  }

  get(sessionId: string): SessionRegistryEntry | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Attach transport after session id is assigned (onsessioninitialized).
   */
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
    this.sessions.set(sessionId, {
      transport,
      lastActivity: Date.now(),
      merchantApiKey,
      provisioningApiKey,
      partnerApiKey,
      merchantAccessLevel,
      merchantAllowedTools,
      credentialFingerprint,
      clientIp,
    });
    transport.onclose = () => {
      this.sessions.delete(sessionId);
    };
  }
}
