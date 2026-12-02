import { afterEach, describe, expect, it, vi } from "vitest";

const captured: { args?: Record<string, unknown> } = {};
vi.mock("ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("ai")>();
  return {
    ...actual,
    streamText: vi.fn((args: Record<string, unknown>) => {
      captured.args = args;
      return {
        output: Promise.resolve({
          safety: "crisis",
          prayer: "",
          spokenPrayer: "",
          passageId: "none",
        }),
      };
    }),
  };
});

const { writePrayer, PRAYER_MODEL } = await import("@/lib/prayer.server");
const { LLM_BASE_URL } = await import("@/lib/ai-provider.server");

const request = {
  need: "Invented need for a test.",
  language: "en" as const,
  tradition: "catholic" as const,
  category: null,
  placeholders: [],
};

afterEach(() => vi.restoreAllMocks());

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
});
