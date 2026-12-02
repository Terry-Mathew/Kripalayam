import { afterEach, describe, expect, it, vi } from "vitest";

const captured: { args?: Record<string, unknown>; output?: unknown } = {};
vi.mock("ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("ai")>();
  return {
    ...actual,
    streamText: vi.fn((args: Record<string, unknown>) => {
      captured.args = args;
      return {
        output: Promise.resolve(
          captured.output ?? {
            safety: "unsafe",
            supportNote: false,
            prayer: "",
            spokenPrayer: "",
            passageId: "none",
          },
        ),
      };
    }),
  };
});

const { streamText } = await import("ai");
const { writePrayer, PRAYER_MODEL } = await import("@/lib/prayer.server");
const { LLM_BASE_URL } = await import("@/lib/ai-provider.server");

const request = {
  need: "Invented need for a test.",
  language: "en" as const,
  tradition: "catholic" as const,
  category: null,
  placeholders: [],
};

afterEach(() => {
  vi.restoreAllMocks();
  captured.output = undefined;
});

const prayer = [
  "Loving Father, I bring before You Your child, who is carrying a heavy weight tonight. Hold them gently and let them feel that they are not alone in this hour of sorrow and fear.",
  "Lord Jesus, surround Your child with people who will listen and stay close. Give them courage to reach out to someone they trust, and give those around them patience, wisdom and kindness.",
  "Holy Spirit, breathe peace into this night and strength into the morning. Quiet every anxious thought that keeps them awake, and remind them that this heavy hour will pass and that help is near. Guard Your child in body and mind, and let them know how deeply they are loved by You and by others. Amen.",
].join("\n\n");

describe("prayer provider", () => {
  it("calls WaveSpeed's OpenAI-compatible Responses endpoint with the chosen model", async () => {
    await writePrayer(request, "key");
    const model = captured.args?.["model"] as { modelId: string; provider: string };
    expect(LLM_BASE_URL).toBe("https://llm.wavespeed.ai/v1");
    expect(model.modelId).toBe(PRAYER_MODEL);
    expect(model.provider).toBe("openai.responses");
  });

  it("can run another model for comparisons", async () => {
    await writePrayer(request, "key", undefined, undefined, "google/gemini-3.8-flash");
    expect((captured.args?.["model"] as { modelId: string }).modelId).toBe(
      "google/gemini-3.8-flash",
    );
  });

  it("never lets the AI library log a failed request, which would contain the need", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    await writePrayer(request, "key");
    const onError = captured.args?.["onError"];
    expect(onError).toBeTypeOf("function");
    (onError as (event: { error: unknown }) => void)({ error: new Error("need text inside") });
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("always writes the prayer for self-harm language and asks for the quiet support line", async () => {
    captured.output = {
      safety: "ok",
      supportNote: true,
      prayer,
      spokenPrayer: prayer,
      passageId: "none",
    };
    const outcome = await writePrayer(request, "key");
    expect(outcome).toMatchObject({ status: "ok", supportNote: true });
    const instructions = String(captured.args?.["instructions"]);
    expect(instructions).toContain("supportNote");
    expect(instructions).not.toContain('"crisis"');
  });

  it("still refuses unsafe requests", async () => {
    expect(await writePrayer(request, "key")).toEqual({ status: "unsafe" });
  });

  it("gives the correction attempt its own time limit", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    // Too short on purpose, so validation fails and the one correction runs.
    captured.output = {
      safety: "ok",
      supportNote: false,
      prayer: "Amen.",
      spokenPrayer: "Amen.",
      passageId: "none",
    };
    const signals: unknown[] = [];
    vi.mocked(streamText).mockClear();
    expect(await writePrayer(request, "key")).toEqual({ status: "unavailable" });
    for (const [args] of vi.mocked(streamText).mock.calls) signals.push(args.abortSignal);
    expect(signals).toHaveLength(2);
    expect(signals[0]).toBeInstanceOf(AbortSignal);
    expect(signals[0]).not.toBe(signals[1]);
    expect(timeout.mock.calls).toEqual([[25_000], [25_000]]);
  });

  it("limits the library to a single retry", async () => {
    await writePrayer(request, "key");
    expect(captured.args?.["maxRetries"]).toBe(1);
  });
});
