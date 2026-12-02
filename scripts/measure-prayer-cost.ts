// Measures the real token use and cost of one prayer per language through the app's own pipeline.
// Run: bun scripts/measure-prayer-cost.ts
// Intercepts the LLM responses to read the usage numbers. Never prints prayer text (AGENTS.md).
import { PRAYER_MODEL, writePrayer } from "../src/lib/prayer.server";

const key = process.env["WAVESPEED_API_KEY"];
if (!key) throw new Error("WAVESPEED_API_KEY missing in .env.local");

const VOICE_PRICE_PER_CHAR = 0.2 / 1000; // elevenlabs/eleven-v3 on WaveSpeed
const usage = { input: 0, cached: 0, output: 0, reasoning: 0, calls: 0 };
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const response = await realFetch(input, init);
  if (!String(input).includes("llm.wavespeed.ai")) return response;
  const text = await response.clone().text();
  // The Responses stream ends with a response.completed event that carries the usage totals.
  const events = text
    .split("\n")
    .filter((line) => line.startsWith("data: "))
    .map((line) => {
      try {
        return JSON.parse(line.slice(6));
      } catch {
        return null;
      }
    });
  const u = events.find((event) => event?.type === "response.completed")?.response?.usage;
  if (u) {
    usage.calls += 1;
    usage.input += u.input_tokens ?? u.prompt_tokens ?? 0;
    usage.cached += u.input_tokens_details?.cached_tokens ?? 0;
    usage.output += u.output_tokens ?? u.completion_tokens ?? 0;
    usage.reasoning += u.output_tokens_details?.reasoning_tokens ?? 0;
  }
  return response;
}) as typeof fetch;

// Per-token prices for the chosen model, from WaveSpeed's model list.
const models = await (
  await realFetch("https://llm.wavespeed.ai/v1/models", {
    headers: { Authorization: "Bearer " + key },
  })
).json();
const pricing = models.data.find((m: { id: string }) => m.id === PRAYER_MODEL).pricing;
const inPrice = Number(pricing.input_price);
const cachedPrice = Number(pricing.cached_price);
const outPrice = Number(pricing.output_price);

// Invented needs only.
const needs = [
  {
    language: "en" as const,
    need: "My son starts his first job in another city next week and I am worried about him being alone.",
  },
  { language: "ml" as const, need: "നാളെ എന്റെ മകളുടെ പരീക്ഷയാണ്. അവൾക്ക് വല്ലാത്ത പേടിയുണ്ട്." },
];
for (const { language, need } of needs) {
  Object.assign(usage, { input: 0, cached: 0, output: 0, reasoning: 0, calls: 0 });
  const outcome = await writePrayer(
    { need, language, tradition: "catholic", category: "family", placeholders: [] },
    key,
  );
  const writing =
    (usage.input - usage.cached) * inPrice + usage.cached * cachedPrice + usage.output * outPrice;
  const spokenChars = outcome.status === "ok" ? outcome.spoken.length : 0;
  const voice = spokenChars * VOICE_PRICE_PER_CHAR;
  console.log(
    [
      language,
      "status=" + outcome.status,
      "llm calls=" + usage.calls,
      "input tokens=" + usage.input + " (cached " + usage.cached + ")",
      "output tokens=" + usage.output + " (reasoning " + usage.reasoning + ")",
      "writing $" + writing.toFixed(4),
      "spoken chars=" + spokenChars,
      "voice $" + voice.toFixed(4),
      "total $" + (writing + voice).toFixed(4),
    ].join(" | "),
  );
}
