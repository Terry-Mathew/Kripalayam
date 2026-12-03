// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The server-function wrapper needs the app build. This stand-in runs the real validator and
// handler directly.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (data: unknown) => data;
    const builder = {
      inputValidator(next: (data: unknown) => unknown) {
        validate = next;
        return builder;
      },
      handler:
        (run: (context: { data: unknown }) => unknown) =>
        ({ data }: { data: unknown }) =>
          run({ data: validate(data) }),
    };
    return builder;
  },
}));
vi.mock("@tanstack/react-start/server", () => ({
  getRequestHeader: () => "203.0.113.7",
  setResponseHeader: vi.fn(),
}));
vi.mock("@/lib/rate-limit.server", () => ({ checkRateLimit: vi.fn(async () => "allowed") }));
vi.mock("@/lib/turnstile.server", () => ({ verifyTurnstile: vi.fn(async () => true) }));
// No real model calls.
vi.mock("@/lib/prayer.server", () => ({
  writePrayer: vi.fn(async () => ({ status: "busy" })),
}));

const { requestPrayer } = await import("@/lib/prayer.functions");
const { checkRateLimit } = await import("@/lib/rate-limit.server");
const { verifyTurnstile } = await import("@/lib/turnstile.server");
const { writePrayer } = await import("@/lib/prayer.server");

const ask = (need: string) =>
  requestPrayer({
    data: {
      need,
      language: "en",
      tradition: "catholic",
      category: null,
      turnstileToken: "token",
    },
  });

beforeEach(() => {
  vi.stubEnv("WAVESPEED_API_KEY", "test-key");
  vi.stubEnv("PLAYBACK_SIGNING_SECRET", "test-only-playback-secret-0123456789abcdef");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "test-only-turnstile-secret");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("prayer kill switch", () => {
  it("answers paused before the rate limit, Turnstile and the model", async () => {
    vi.stubEnv("PRAYER_ENABLED", "false");
    expect(await ask("Invented need about an exam.")).toEqual({ status: "paused" });
    expect(checkRateLimit).not.toHaveBeenCalled();
    expect(verifyTurnstile).not.toHaveBeenCalled();
    expect(writePrayer).not.toHaveBeenCalled();
  });

  it("still refuses an unsafe request as unsafe", async () => {
    vi.stubEnv("PRAYER_ENABLED", "false");
    expect(await ask("Please curse the examiner.")).toEqual({ status: "unsafe" });
  });

  it("tells a refused human check apart from an unavailable service", async () => {
    vi.mocked(verifyTurnstile).mockResolvedValueOnce(false);
    expect(await ask("Invented need about an exam.")).toEqual({ status: "human-check" });
    expect(writePrayer).not.toHaveBeenCalled();
  });

  it.each(["", "true", "0"])("stays on when PRAYER_ENABLED is %j", async (value) => {
    vi.stubEnv("PRAYER_ENABLED", value);
    expect(await ask("Invented need about an exam.")).toEqual({ status: "busy" });
    expect(writePrayer).toHaveBeenCalledTimes(1);
  });
});
