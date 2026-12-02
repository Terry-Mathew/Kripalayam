import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "@/lib/turnstile.server";

const SECRET = "test-only-turnstile-secret";
const TOKEN = "token-from-widget";

function stubSiteverify(body: unknown, status = 200) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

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
