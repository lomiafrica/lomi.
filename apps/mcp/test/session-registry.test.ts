import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import type { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Redis } from "ioredis";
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

type PipelineValue = string | number;

function pipelineEntry(value: PipelineValue): [null, PipelineValue] {
  return [null, value];
}

/** Minimal in-memory fake of the ioredis Sorted Set commands the registry uses. */
function fakeRedis(options?: { failExec?: boolean }) {
  const zsets = new Map<string, Map<string, number>>();
  const writtenStrings: string[] = [];
  const zset = (k: string) => {
    let m = zsets.get(k);
    if (!m) {
      m = new Map();
      zsets.set(k, m);
    }
    return m;
  };
  const removeByScore = (k: string, max: number) => {
    const m = zset(k);
    let removed = 0;
    for (const [member, score] of m) {
      if (score <= max) {
        m.delete(member);
        removed += 1;
      }
    }
    return removed;
  };
  return {
    writtenStrings,
    zsets,
    zremrangebyscore: async (k: string, _min: string, max: number) =>
      removeByScore(k, max),
    multi: () => {
      const ops: Array<() => PipelineValue> = [];
      const pipeline = {
        set: (k: string, v: string) => {
          ops.push(() => {
            writtenStrings.push(`${k}:${v}`);
            return "OK";
          });
          return pipeline;
        },
        zadd: (k: string, score: number, member: string) => {
          ops.push(() => {
            zset(k).set(member, score);
            return 1;
          });
          return pipeline;
        },
        zrem: (k: string, member: string) => {
          ops.push(() => (zset(k).delete(member) ? 1 : 0));
          return pipeline;
        },
        zremrangebyscore: (k: string, _min: string, max: number) => {
          ops.push(() => removeByScore(k, max));
          return pipeline;
        },
        zcard: (k: string) => {
          ops.push(() => zset(k).size);
          return pipeline;
        },
        pexpire: (_k: string, _ms: number) => {
          ops.push(() => 1);
          return pipeline;
        },
        exec: async () => {
          if (options?.failExec) {
            throw new Error("ECONNREFUSED");
          }
          return ops.map((op) => pipelineEntry(op()));
        },
      };
      return pipeline;
    },
  };
}

function asSessionRedis(redis: ReturnType<typeof fakeRedis>): Redis {
  // SAFETY: The fake implements multi(), exec(), and zremrangebyscore, the only Redis commands RedisMcpSessionRegistry calls.
  return asSessionRedis(redis);
}

describe("RedisMcpSessionRegistry", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: 1_000 });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shares the per-credential cap across registry instances", async () => {
    const redis = fakeRedis();
    const a = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      100,
      60_000,
      2,
      20,
    );
    const b = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      100,
      60_000,
      2,
      20,
    );
    a.attachSession(
      "s1",
      mockTransport(),
      "key-a",
      null,
      "full",
      null,
      "fp",
      "1.1.1.1",
    );
    b.attachSession(
      "s2",
      mockTransport(),
      "key-a",
      null,
      "full",
      null,
      "fp",
      "2.2.2.2",
    );
    const verdict = await b.canAcceptSessionFor("fp", "3.3.3.3");
    expect(verdict).toEqual({ ok: false, reason: "max_per_key" });
    expect((await b.canAcceptSessionFor("other", "3.3.3.3")).ok).toBe(true);
  });

  it("shares the global and per-IP session caps across registry instances", async () => {
    const redis = fakeRedis();
    const a = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      10,
      60_000,
      20,
      2,
    );
    const b = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      10,
      60_000,
      20,
      2,
    );
    a.attachSession(
      "s1",
      mockTransport(),
      "k1",
      null,
      "full",
      null,
      "fp1",
      "9.9.9.9",
    );
    b.attachSession(
      "s2",
      mockTransport(),
      "k2",
      null,
      "full",
      null,
      "fp2",
      "9.9.9.9",
    );
    expect(await b.canAcceptSessionFor("fp3", "9.9.9.9")).toEqual({
      ok: false,
      reason: "max_per_ip",
    });

    const redisGlobal = fakeRedis();
    const g1 = new RedisMcpSessionRegistry(
      asSessionRedis(redisGlobal),
      2,
      60_000,
      20,
      20,
    );
    const g2 = new RedisMcpSessionRegistry(
      asSessionRedis(redisGlobal),
      2,
      60_000,
      20,
      20,
    );
    g1.attachSession(
      "s1",
      mockTransport(),
      "k1",
      null,
      "full",
      null,
      "fp1",
      "1.1.1.1",
    );
    g2.attachSession(
      "s2",
      mockTransport(),
      "k2",
      null,
      "full",
      null,
      "fp2",
      "2.2.2.2",
    );
    expect(await g2.canAcceptSessionFor("fp3", "3.3.3.3")).toEqual({
      ok: false,
      reason: "max_sessions",
    });
  });

  it("never writes plaintext API keys to Redis", async () => {
    const redis = fakeRedis();
    const reg = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      10,
      60_000,
      8,
      20,
    );
    reg.attachSession(
      "s1",
      mockTransport(),
      "lomi_sk_live_secret_merchant",
      "lomi_prov_secret",
      "full",
      "lomi_partner_secret",
      "fp-hash",
      "1.2.3.4",
    );
    await Promise.resolve();
    expect(redis.writtenStrings).toEqual([]);
    const dumped = JSON.stringify(
      [...redis.zsets.entries()].map(([k, v]) => [k, [...v.entries()]]),
    );
    expect(dumped).not.toContain("lomi_sk_live_secret_merchant");
    expect(dumped).not.toContain("lomi_prov_secret");
    expect(dumped).not.toContain("lomi_partner_secret");
  });

  it("automatically evicts expired slots across replicas without leaking caps", async () => {
    const redis = fakeRedis();
    const a = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      1,
      60_000,
      1,
      1,
    );
    const b = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      1,
      60_000,
      1,
      1,
    );
    a.attachSession(
      "s1",
      mockTransport(),
      "k1",
      null,
      "full",
      null,
      "fp1",
      "1.1.1.1",
    );
    expect((await b.canAcceptSessionFor("fp1", "1.1.1.1")).ok).toBe(false);

    // Simulate replica A crashing without drop(); after TTL, replica B reclaims all caps.
    vi.advanceTimersByTime(61_000);
    expect((await b.canAcceptSessionFor("fp1", "1.1.1.1")).ok).toBe(true);
  });

  it("touch refreshes expiry in Redis so active sessions remain counted", async () => {
    const redis = fakeRedis();
    const a = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      1,
      60_000,
      1,
      1,
    );
    const b = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      1,
      60_000,
      1,
      1,
    );
    a.attachSession(
      "s1",
      mockTransport(),
      "k1",
      null,
      "full",
      null,
      "fp1",
      "1.1.1.1",
    );

    vi.advanceTimersByTime(45_000);
    a.touch("s1");
    vi.advanceTimersByTime(45_000);

    // Total elapsed = 90s > 60s TTL, but touched at 45s -> expires at 105s.
    expect(await b.canAcceptSessionFor("fp1", "1.1.1.1")).toEqual({
      ok: false,
      reason: "max_sessions",
    });
  });

  it("frees a shared slot when a session drops", async () => {
    const redis = fakeRedis();
    const a = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      1,
      60_000,
      20,
      20,
    );
    const b = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      1,
      60_000,
      20,
      20,
    );
    a.attachSession(
      "s1",
      mockTransport(),
      "k1",
      null,
      "full",
      null,
      "fp1",
      "1.1.1.1",
    );
    expect((await b.canAcceptSessionFor("fp1", "2.2.2.2")).ok).toBe(false);
    a.drop("s1");
    expect((await b.canAcceptSessionFor("fp1", "2.2.2.2")).ok).toBe(true);
  });

  it("falls back to local caps when Redis errors", async () => {
    const redis = fakeRedis({ failExec: true });
    const reg = new RedisMcpSessionRegistry(
      asSessionRedis(redis),
      10,
      60_000,
      1,
      20,
    );
    reg.attachSession(
      "s1",
      mockTransport(),
      "k1",
      null,
      "full",
      null,
      "fp1",
      "1.1.1.1",
    );
    expect(await reg.canAcceptSessionFor("fp1", "2.2.2.2")).toEqual({
      ok: false,
      reason: "max_per_key",
    });
    expect(await reg.canAcceptSessionFor("fp2", "2.2.2.2")).toEqual({
      ok: true,
    });
  });
});
