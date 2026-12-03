// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/rate-limit.server", () => ({ checkRateLimit: vi.fn(async () => "allowed") }));
// No real voice calls: the provider module is replaced.
vi.mock("@/lib/speech.server", () => ({
  synthesizeSpeech: vi.fn(async () => ({ status: "ok", audio: new Uint8Array([1, 2, 3]) })),
}));

const { checkRateLimit } = await import("@/lib/rate-limit.server");
const { synthesizeSpeech } = await import("@/lib/speech.server");
const { signPlayback } = await import("@/lib/signing");
const { sourcedPassages } = await import("@/lib/scripture");
const { Route } = await import("@/routes/api/speech");

const SECRET = "test-only-playback-secret-0123456789abcdef";
type Handler = (context: { request: Request }) => Promise<Response>;
const post = (Route.options.server!.handlers as unknown as { POST: Handler }).POST;

function send(body: string, headers: Record<string, string> = {}) {
  return post({
    request: new Request("https://example.test/api/speech", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body,
    }),
  });
}

// Every grant gets its own expiry, so every test has its own signature.
let grants = 0;
async function grant(spoken = "Loving Father, hold this dear one. Amen.") {
  const passageId = sourcedPassages.find((passage) => passage.translation === "web_en")!.id;
  const claim = { spoken, language: "en", passageId, expires: Date.now() + 60_000 + ++grants };
  return { ...claim, signature: await signPlayback(SECRET, claim) };
}
const prayerPart = async () => JSON.stringify({ part: "prayer", ...(await grant()) });

beforeEach(() => {
  vi.stubEnv("PLAYBACK_SIGNING_SECRET", SECRET);
  vi.stubEnv("WAVESPEED_API_KEY", "test-key");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("voice kill switch", () => {
  it("answers 503 before the rate limit and the voice provider", async () => {
    vi.stubEnv("SPEECH_ENABLED", "false");
    const response = await send(await prayerPart());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "unavailable" });
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(checkRateLimit).not.toHaveBeenCalled();
    expect(synthesizeSpeech).not.toHaveBeenCalled();
  });

  it.each(["", "true", "0"])("stays on when SPEECH_ENABLED is %j", async (value) => {
    vi.stubEnv("SPEECH_ENABLED", value);
    expect((await send(await prayerPart())).status).toBe(200);
  });
});

describe("voice request size", () => {
  async function expectTooLarge(response: Response) {
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "invalid" });
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(synthesizeSpeech).not.toHaveBeenCalled();
  }

  it("refuses a declared length over 16 KB without reading the body", async () => {
    await expectTooLarge(await send(await prayerPart(), { "content-length": "16385" }));
  });

  it("refuses an oversized body whatever the declared length says", async () => {
    await expectTooLarge(await send("x".repeat(16_385), { "content-length": "10" }));
  });

  it("measures bytes, not characters", async () => {
    // 6,000 Malayalam letters are 18,000 bytes.
    await expectTooLarge(await send("അ".repeat(6_000)));
  });

  it("accepts the longest Malayalam prayer the app can send", async () => {
    const body = JSON.stringify({ part: "prayer", ...(await grant("അ".repeat(3_000))) });
    expect((await send(body)).status).toBe(200);
  });

  it("answers 400 for a body that is not JSON", async () => {
    const response = await send("not json");
    expect(response.status).toBe(400);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});

describe("voice replay protection", () => {
  it("speaks each part of one grant at most twice", async () => {
    const claim = await grant();
    const play = (part: string) => send(JSON.stringify({ part, ...claim }));
    expect((await play("prayer")).status).toBe(200);
    expect((await play("prayer")).status).toBe(200);
    const third = await play("prayer");
    expect(third.status).toBe(403);
    expect(await third.json()).toEqual({ error: "used" });
    expect(third.headers.get("cache-control")).toBe("no-store");
    expect(synthesizeSpeech).toHaveBeenCalledTimes(2);
    expect((await play("scripture")).status).toBe(200);
  });

  it("keeps the expired answer for a grant that has run out of time", async () => {
    const claim = { spoken: "Fixture text only.", language: "en", passageId: null, expires: 1 };
    const signature = await signPlayback(SECRET, claim);
    const response = await send(JSON.stringify({ part: "prayer", ...claim, signature }));
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "expired" });
    expect(synthesizeSpeech).not.toHaveBeenCalled();
  });

  it("does not spend a use on a forged request", async () => {
    const claim = await grant();
    const forged = JSON.stringify({ part: "prayer", ...claim, spoken: "Say anything" });
    for (let attempt = 0; attempt < 3; attempt += 1) expect((await send(forged)).status).toBe(403);
    expect((await send(JSON.stringify({ part: "prayer", ...claim }))).status).toBe(200);
  });
});
