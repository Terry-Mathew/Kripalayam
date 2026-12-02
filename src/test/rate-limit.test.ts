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
    const limit = vi.fn(async () => ({ success: true }));
    setEdgeEnv({ PRAYER_RATE_LIMIT: { limit } });
    await checkRateLimit("prayer", IP);
    const key = limit.mock.calls[0]?.[0].key ?? "";
    expect(key.startsWith("prayer:")).toBe(true);
    expect(key).not.toContain(IP);
  });

  it("uses separate keys for the prayer and speech limiters", async () => {
    const limit = vi.fn(async () => ({ success: true }));
    setEdgeEnv({ PRAYER_RATE_LIMIT: { limit }, SPEECH_RATE_LIMIT: { limit } });
    await checkRateLimit("prayer", IP);
    await checkRateLimit("speech", IP);
    const [first, second] = limit.mock.calls.map((call) => call[0].key);
    expect(first?.startsWith("prayer:")).toBe(true);
    expect(second?.startsWith("speech:")).toBe(true);
    expect(first).not.toBe(second);
  });
});
