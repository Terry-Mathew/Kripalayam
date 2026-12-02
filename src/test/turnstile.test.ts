// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { setEdgeEnv } from "@/lib/edge-env.server";
import { verifyTurnstile } from "@/lib/turnstile.server";

const SECRET = "test-only-turnstile-secret";
// Cloudflare's documented always-pass test secret. Public, and never valid for production.
const TEST_SECRET = "1x0000000000000000000000000000000AA";
const TOKEN = "token-from-widget";

function stubSiteverify(body: unknown, status = 200) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  setEdgeEnv(undefined);
});

describe("Turnstile verification", () => {
  it("accepts a token that passed for the prayer action", async () => {
    stubSiteverify({ success: true, action: "prayer" });
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(true);
  });

  it("accepts Cloudflare's always-pass test secret, which returns no action, for local development", async () => {
    stubSiteverify({ success: true, hostname: "example.com" });
    expect(await verifyTurnstile(TOKEN, "1x0000000000000000000000000000000AA")).toBe(true);
  });

  it("still requires the action for a real secret", async () => {
    stubSiteverify({ success: true, hostname: "example.com" });
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(false);
  });

  it("rejects a token issued for a different action", async () => {
    stubSiteverify({ success: true, action: "login" });
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(false);
  });

  it("rejects a token Cloudflare did not accept", async () => {
    stubSiteverify({ success: false, action: "prayer", "error-codes": ["timeout-or-duplicate"] });
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(false);
  });

  it("rejects when Cloudflare answers with an error status", async () => {
    stubSiteverify({ success: true, action: "prayer" }, 500);
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(false);
  });

  it("fails closed when the network call throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(false);
  });

  it("sends the secret and token to the siteverify endpoint without the visitor IP", async () => {
    const fetchMock = stubSiteverify({ success: true, action: "prayer" });
    await verifyTurnstile(TOKEN, SECRET);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    const form = init.body as FormData;
    expect(form.get("secret")).toBe(SECRET);
    expect(form.get("response")).toBe(TOKEN);
    expect(form.has("remoteip")).toBe(false);
  });
});

describe("Turnstile time limit", () => {
  it("gives Cloudflare 5 seconds, then rejects", async () => {
    const asked: number[] = [];
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms: number) => {
      asked.push(ms);
      const controller = new AbortController();
      setTimeout(() => controller.abort(new DOMException("timed out", "TimeoutError")), 20);
      return controller.signal;
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: unknown, init: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
          }),
      ),
    );
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(false);
    expect(asked).toEqual([5_000]);
  }, 2_000);
});

describe("Turnstile test secret in a deployed Worker", () => {
  it("is refused without asking Cloudflare", async () => {
    setEdgeEnv({});
    const fetchMock = stubSiteverify({ success: true });
    expect(await verifyTurnstile(TOKEN, TEST_SECRET)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["", "1", "TRUE", "false"])("stays refused when the override is %j", async (value) => {
    setEdgeEnv({});
    vi.stubEnv("ALLOW_TEST_TURNSTILE", value);
    stubSiteverify({ success: true });
    expect(await verifyTurnstile(TOKEN, TEST_SECRET)).toBe(false);
  });

  it("works only when explicitly allowed", async () => {
    setEdgeEnv({});
    vi.stubEnv("ALLOW_TEST_TURNSTILE", "true");
    stubSiteverify({ success: true });
    expect(await verifyTurnstile(TOKEN, TEST_SECRET)).toBe(true);
  });

  it("does not affect a real secret", async () => {
    setEdgeEnv({});
    stubSiteverify({ success: true, action: "prayer" });
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(true);
  });
});

describe("Turnstile hostname allowlist", () => {
  const hosts = " prayer.example.org , ,WWW.Example.org";

  it.each(["prayer.example.org", "www.example.org", "PRAYER.example.ORG"])(
    "accepts the listed hostname %s",
    async (hostname) => {
      vi.stubEnv("TURNSTILE_ALLOWED_HOSTNAMES", hosts);
      stubSiteverify({ success: true, action: "prayer", hostname });
      expect(await verifyTurnstile(TOKEN, SECRET)).toBe(true);
    },
  );

  it.each(["evil.example.net", "sub.prayer.example.org", "", undefined])(
    "rejects the unlisted hostname %j",
    async (hostname) => {
      vi.stubEnv("TURNSTILE_ALLOWED_HOSTNAMES", hosts);
      stubSiteverify({ success: true, action: "prayer", hostname });
      expect(await verifyTurnstile(TOKEN, SECRET)).toBe(false);
    },
  );

  it("checks nothing when the list is empty", async () => {
    vi.stubEnv("TURNSTILE_ALLOWED_HOSTNAMES", "");
    stubSiteverify({ success: true, action: "prayer", hostname: "anything.example.net" });
    expect(await verifyTurnstile(TOKEN, SECRET)).toBe(true);
  });

  it("skips the list for an explicitly allowed test secret", async () => {
    vi.stubEnv("TURNSTILE_ALLOWED_HOSTNAMES", hosts);
    vi.stubEnv("ALLOW_TEST_TURNSTILE", "true");
    stubSiteverify({ success: true, hostname: "example.com" });
    expect(await verifyTurnstile(TOKEN, TEST_SECRET)).toBe(true);
  });

  it("still applies the list to a test secret that was not explicitly allowed", async () => {
    vi.stubEnv("TURNSTILE_ALLOWED_HOSTNAMES", hosts);
    stubSiteverify({ success: true, hostname: "example.com" });
    expect(await verifyTurnstile(TOKEN, TEST_SECRET)).toBe(false);
  });
});
