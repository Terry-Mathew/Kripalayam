import { afterEach, describe, expect, it, vi } from "vitest";
import { setEdgeEnv } from "@/lib/edge-env.server";
import { checkRateLimit } from "@/lib/rate-limit.server";

const IP = "203.0.113.7";

afterEach(() => setEdgeEnv(undefined));

describe("rate limits", () => {
  it("lets requests through outside Cloudflare, where there is no limiter", async () => {
    setEdgeEnv(undefined);
    expect(await checkRateLimit("prayer", IP)).toBe("allowed");
  });

  it("reports limited when the limiter refuses the visitor", async () => {
    setEdgeEnv({ PRAYER_RATE_LIMIT: { limit: async () => ({ success: false }) } });
    expect(await checkRateLimit("prayer", IP)).toBe("limited");
  });

  it("reports allowed when the limiter accepts the visitor", async () => {
    setEdgeEnv({ SPEECH_RATE_LIMIT: { limit: async () => ({ success: true }) } });
    expect(await checkRateLimit("speech", IP)).toBe("allowed");
  });

  it("fails closed when a deployed Worker is missing its binding", async () => {
    setEdgeEnv({ SOMETHING_ELSE: {} });
    expect(await checkRateLimit("prayer", IP)).toBe("unconfigured");
  });

  it("fails closed when the limiter throws", async () => {
    setEdgeEnv({
      PRAYER_RATE_LIMIT: {
        limit: async () => {
          throw new Error("limiter down");
        },
      },
    });
    expect(await checkRateLimit("prayer", IP)).toBe("unconfigured");
  });

  it("keys each visitor by a hash, never the raw IP address", async () => {
    const limit = vi.fn(async (_options: { key: string }) => ({ success: true }));
    setEdgeEnv({ PRAYER_RATE_LIMIT: { limit } });
    await checkRateLimit("prayer", IP);
    const key = limit.mock.calls[0]?.[0].key ?? "";
    expect(key.startsWith("prayer:")).toBe(true);
    expect(key).not.toContain(IP);
  });

  it("uses separate keys for the prayer and speech limiters", async () => {
    const limit = vi.fn(async (_options: { key: string }) => ({ success: true }));
    setEdgeEnv({ PRAYER_RATE_LIMIT: { limit }, SPEECH_RATE_LIMIT: { limit } });
    await checkRateLimit("prayer", IP);
    await checkRateLimit("speech", IP);
    const [first, second] = limit.mock.calls.map((call) => call[0].key);
    expect(first?.startsWith("prayer:")).toBe(true);
    expect(second?.startsWith("speech:")).toBe(true);
    expect(first).not.toBe(second);
  });
});

describe("visitor buckets by address", () => {
  async function keyFor(ip: string) {
    const limit = vi.fn(async (_options: { key: string }) => ({ success: true }));
    setEdgeEnv({ PRAYER_RATE_LIMIT: { limit } });
    await checkRateLimit("prayer", ip);
    return limit.mock.calls[0]![0].key;
  }

  it("puts every address of one IPv6 /64 in the same bucket", async () => {
    const first = await keyFor("2001:db8:abcd:12::1");
    expect(await keyFor("2001:db8:abcd:12:ffff:ffff:ffff:ffff")).toBe(first);
    expect(await keyFor("2001:0DB8:ABCD:0012:0000:0000:0000:0099")).toBe(first);
    expect(await keyFor("2001:db8:abcd:12:1:2:3:4%eth0")).toBe(first);
  });

  it("keeps different IPv6 /64 networks apart", async () => {
    expect(await keyFor("2001:db8:abcd:12::1")).not.toBe(await keyFor("2001:db8:abcd:13::1"));
    expect(await keyFor("2001:db8::1")).not.toBe(await keyFor("2001:db9::1"));
  });

  it("keeps IPv4 addresses exact", async () => {
    expect(await keyFor("203.0.113.7")).not.toBe(await keyFor("203.0.113.8"));
  });

  it("treats an IPv4-mapped address as its IPv4 address, not one shared IPv6 bucket", async () => {
    const plain = await keyFor("203.0.113.7");
    expect(await keyFor("::ffff:203.0.113.7")).toBe(plain);
    expect(await keyFor("::ffff:cb00:7107")).toBe(plain);
    expect(await keyFor("::ffff:203.0.113.8")).not.toBe(plain);
  });

  it("keeps unreadable values apart instead of merging them", async () => {
    expect(await keyFor("not:an:address")).not.toBe(await keyFor("also:not:one"));
    expect(await keyFor("1::2::3")).not.toBe(await keyFor("1::2::4"));
  });

  it("never puts a raw IPv6 address or prefix in the key", async () => {
    expect(await keyFor("2001:db8:abcd:12::1")).not.toContain("2001");
  });
});
