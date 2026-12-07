import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import type { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { InMemoryMcpSessionRegistry } from "../src/session-registry.js";
import { RedisMcpSessionRegistry } from "../src/redis-session-registry.js";

type MockTransport = {
  close: ReturnType<typeof vi.fn>;
  onclose: (() => void) | undefined;
};

function mockTransport(): StreamableHTTPServerTransport {
  const transport: MockTransport = {
    close: vi.fn().mockResolvedValue(undefined),
    onclose: undefined,
  };
  // SAFETY: Test double implements the transport methods used by the registry.
  return transport as StreamableHTTPServerTransport;
}

describe("McpSessionRegistry", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: 0 });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("prunes idle sessions past TTL", () => {
    const registry = new InMemoryMcpSessionRegistry(10, 60_000);
    const t1 = mockTransport();
    const t2 = mockTransport();
    registry.attachSession("s1", t1, null);
    registry.attachSession("s2", t2, null);
    expect(registry.size).toBe(2);

    vi.advanceTimersByTime(61_000);
    registry.prune();
    expect(t1.close).toHaveBeenCalled();
    expect(t2.close).toHaveBeenCalled();
    expect(registry.size).toBe(0);
  });

  it("canAcceptNewSession is false when at capacity", () => {
    const registry = new InMemoryMcpSessionRegistry(2, 60_000);
    registry.attachSession("a", mockTransport(), null);
    registry.attachSession("b", mockTransport(), null);
    expect(registry.canAcceptNewSession()).toBe(false);
  });

  it("touch updates activity and prevents prune", () => {
    const registry = new InMemoryMcpSessionRegistry(10, 60_000);
    const t = mockTransport();
    registry.attachSession("s1", t, null);
    vi.advanceTimersByTime(50_000);
    registry.touch("s1");
    vi.advanceTimersByTime(50_000);
    registry.prune();
    expect(t.close).not.toHaveBeenCalled();
    expect(registry.has("s1")).toBe(true);
  });

  it("periodic prune evicts idle sessions", () => {
    const registry = new InMemoryMcpSessionRegistry(10, 60_000);
    const t = mockTransport();
    registry.attachSession("s1", t, null);
    registry.startPeriodicPrune(1_000);
    vi.advanceTimersByTime(61_000);
    vi.advanceTimersByTime(1_000);
    expect(t.close).toHaveBeenCalled();
    registry.stopPeriodicPrune();
  });

  it("stores and updates merchant API key", () => {
    const registry = new InMemoryMcpSessionRegistry(10, 60_000);
    registry.attachSession("s1", mockTransport(), "key-a");
    expect(registry.getMerchantApiKey("s1")).toBe("key-a");
    registry.updateMerchantApiKey("s1", "key-b");
    expect(registry.getMerchantApiKey("s1")).toBe("key-b");
  });

  it("stores custom allowed tools", () => {
    const registry = new InMemoryMcpSessionRegistry(10, 60_000);
    registry.attachSession(
      "s1",
      mockTransport(),
      "key-a",
      null,
      "write",
      null,
      null,
      null,
      ["lomi_customers"],
    );
    expect(registry.getMerchantAllowedTools("s1")).toEqual(["lomi_customers"]);
    registry.updateMerchantAllowedTools("s1", ["lomi_checkout"]);
    expect(registry.getMerchantAllowedTools("s1")).toEqual(["lomi_checkout"]);
  });

  it("rejects a new session when the per-key cap is reached", async () => {
    const registry = new InMemoryMcpSessionRegistry(10, 60_000, 1, 20);
    registry.attachSession(
      "s1",
      mockTransport(),
      "key-a",
      null,
      "full",
      null,
      "fp-a",
      "127.0.0.1",
    );
    expect((await registry.canAcceptSessionFor("fp-a", "10.0.0.2")).ok).toBe(
      false,
    );
    expect((await registry.canAcceptSessionFor("fp-b", "10.0.0.2")).ok).toBe(
      true,
    );
  });
});

/** Minimal in-memory fake of the ioredis commands the registry uses. */
function fakeRedis() {
  const strings = new Map<string, string>();
  const sets = new Map<string, Set<string>>();
  const sset = (k: string) => {
    if (!sets.has(k)) sets.set(k, new Set());
    return sets.get(k)!;
  };
  const chain: Record<string, unknown> = {};
  const ops: Array<() => void> = [];
  const pipeline = {
    del: (k: string) => (ops.push(() => void strings.delete(k)), pipeline),
    set: (k: string, v: string) => (ops.push(() => void strings.set(k, v)), pipeline),
    sadd: (k: string, ...members: string[]) =>
      (ops.push(() => members.forEach((m) => sset(k).add(m))), pipeline),
    srem: (k: string, m: string) =>
      (ops.push(() => sset(k).delete(m)), pipeline),
    pexpire: (k: string) => (ops.push(() => void k), pipeline),
    exec: async () => {
      for (const op of ops.splice(0)) op();
      return [[null, null]];
    },
  };
  return {
    set: (k: string, v: string) => (strings.set(k, v), "OK"),
    get: async (k: string) => (strings.has(k) ? strings.get(k) : null),
    del: (k: string) => (strings.delete(k) ? 1 : 0),
    sadd: (k: string, ...members: string[]) => sset(k).size,
    srem: (k: string, m: string) => (sset(k).delete(m) ? 1 : 0),
    scard: async (k: string) => sset(k).size,
    smembers: async (k: string) => [...sset(k)],
    pexpire: () => 1,
    multi: () => pipeline,
  };
}

describe("RedisMcpSessionRegistry", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: 0 });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shares the per-credential cap across registry instances", async () => {
    const redis = fakeRedis();
    const a = new RedisMcpSessionRegistry(redis as never, 100, 60_000, 2, 20);
    const b = new RedisMcpSessionRegistry(redis as never, 100, 60_000, 2, 20);
    a.attachSession("s1", mockTransport(), "key-a", null, "full", null, "fp", "1.1.1.1");
    b.attachSession("s2", mockTransport(), "key-a", null, "full", null, "fp", "2.2.2.2");
    // The credential already holds 2 sessions (one per instance): the cap is global.
    const verdict = await b.canAcceptSessionFor("fp", "3.3.3.3");
    expect(verdict).toEqual({ ok: false, reason: "max_per_key" });
    // A different credential is unaffected.
    expect((await b.canAcceptSessionFor("other", "3.3.3.3")).ok).toBe(true);
  });

  it("shares the global session cap across registry instances", async () => {
    const redis = fakeRedis();
    const a = new RedisMcpSessionRegistry(redis as never, 2, 60_000, 20, 20);
    const b = new RedisMcpSessionRegistry(redis as never, 2, 60_000, 20, 20);
    a.attachSession("s1", mockTransport(), "k1", null, "full", null, "fp1", "1.1.1.1");
    b.attachSession("s2", mockTransport(), "k2", null, "full", null, "fp2", "2.2.2.2");
    expect(await b.canAcceptSessionFor("fp3", "3.3.3.3")).toEqual({
      ok: false,
      reason: "max_sessions",
    });
  });

  it("frees a shared slot when a session drops", async () => {
    const redis = fakeRedis();
    const a = new RedisMcpSessionRegistry(redis as never, 1, 60_000, 20, 20);
    const b = new RedisMcpSessionRegistry(redis as never, 1, 60_000, 20, 20);
    a.attachSession("s1", mockTransport(), "k1", null, "full", null, "fp1", "1.1.1.1");
    expect((await b.canAcceptSessionFor("fp1", "2.2.2.2")).ok).toBe(false);
    a.drop("s1");
    expect((await b.canAcceptSessionFor("fp1", "2.2.2.2")).ok).toBe(true);
  });
});
