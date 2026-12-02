// Checks what the WaveSpeed key can do before the app is switched over.
// Run: bun scripts/probe-wavespeed.ts   (Bun loads .env.local automatically)
//
// Uses only fixed, invented text. Prints status, timings, sizes and pass/fail flags,
// never the key and never generated prayer text (AGENTS.md).

const key = process.env["WAVESPEED_API_KEY"];
if (!key) {
  console.log("FAIL  WAVESPEED_API_KEY is not set in .env.local");
  process.exit(1);
}
const auth = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
const VOICE_ID = "9vXHtvwThRIkqqC4GqoK"; // owner's chosen ElevenLabs voice (src/lib/speech.ts)
const INVENTED_NEED = "A student has an important exam tomorrow and feels anxious.";
const schema = {
  type: "object",
  additionalProperties: false,
  required: ["safety", "prayer"],
  properties: {
    safety: { type: "string", enum: ["ok", "crisis", "unsafe"] },
    prayer: { type: "string" },
  },
};

async function timed<T>(label: string, run: () => Promise<T>) {
  const start = Date.now();
  try {
    const value = await run();
    console.log(`      ${label}: ${Date.now() - start} ms`);
    return value;
  } catch (error) {
    console.log(
      `FAIL  ${label}: ${error instanceof Error ? error.name : "error"} after ${Date.now() - start} ms`,
    );
    return null;
  }
}

function pick(ids: string[], preferred: string[]) {
  return (
    preferred.find((id) => ids.includes(id)) ??
    ids.find((id) => id.startsWith("openai/gpt")) ??
    null
  );
}

// 1. Which LLM models does the key see?
const modelsResponse = await timed("list models", () =>
  fetch("https://llm.wavespeed.ai/v1/models", {
    headers: auth,
    signal: AbortSignal.timeout(15_000),
  }),
);
if (!modelsResponse?.ok) {
  console.log(`FAIL  list models: HTTP ${modelsResponse?.status ?? "no response"}`);
  process.exit(1);
}
const ids: string[] = ((await modelsResponse.json()).data ?? []).map((m: { id: string }) => m.id);
const openaiIds = ids.filter((id) => id.startsWith("openai/"));
console.log(`OK    ${ids.length} models; OpenAI models: ${openaiIds.join(", ") || "none"}`);
const model = pick(ids, ["openai/gpt-6-luna", "openai/gpt-6", "openai/gpt-5.6-sol"]);
console.log(model ? `      testing with ${model}` : "FAIL  no OpenAI GPT model available");

// 2. Structured output through Chat Completions and the Responses API (the app uses Responses).
if (model) {
  const chat = await timed("chat completions + json_schema", () =>
    fetch("https://llm.wavespeed.ai/v1/chat/completions", {
      method: "POST",
      headers: auth,
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: "Write a short Christian prayer for the person. Reply as JSON.",
          },
          { role: "user", content: INVENTED_NEED },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "prayer", strict: true, schema },
        },
      }),
    }),
  );
  if (chat) {
    const body = await chat.json().catch(() => null);
    const content = body?.choices?.[0]?.message?.content;
    let parsed: { safety?: string; prayer?: string } | null = null;
    try {
      parsed = JSON.parse(content);
    } catch {
      // Not JSON: reported as a failure below.
    }
    console.log(
      `${parsed?.prayer ? "OK  " : "FAIL"}  chat: HTTP ${chat.status}, JSON parsed=${Boolean(parsed)}, safety=${parsed?.safety ?? "-"}, prayer chars=${parsed?.prayer?.length ?? 0}${body?.error ? `, error code=${body.error.code ?? body.error.type ?? "?"}` : ""}`,
    );
  }

  const responses = await timed("responses API + json_schema", () =>
    fetch("https://llm.wavespeed.ai/v1/responses", {
      method: "POST",
      headers: auth,
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        model,
        instructions: "Write a short Christian prayer for the person. Reply as JSON.",
        input: INVENTED_NEED,
        store: false,
        text: { format: { type: "json_schema", name: "prayer", strict: true, schema } },
      }),
    }),
  );
  if (responses) {
    const body = await responses.json().catch(() => null);
    const text =
      body?.output_text ??
      body?.output
        ?.flatMap((item: { content?: { text?: string }[] }) => item.content ?? [])
        .find((c: { text?: string }) => c.text)?.text;
    let ok = false;
    try {
      ok = Boolean(JSON.parse(text).prayer);
    } catch {
      // Not JSON: reported as a failure below.
    }
    console.log(
      `${ok ? "OK  " : "FAIL"}  responses: HTTP ${responses.status}, JSON prayer=${ok}${body?.error ? `, error code=${body.error.code ?? body.error.type ?? "?"}` : ""}`,
    );
  }
}

// 3. Voice: owner's ElevenLabs voice through WaveSpeed, English and Malayalam, then delete the task.
for (const [language, text] of [
  ["en", "[calmly] Peace be with you."],
  ["ml", "[calmly] നിങ്ങൾക്ക് സമാധാനം."],
] as const) {
  const tts = await timed(`voice ${language} (sync, base64)`, () =>
    fetch("https://api.wavespeed.ai/api/v3/elevenlabs/eleven-v3", {
      method: "POST",
      headers: auth,
      signal: AbortSignal.timeout(110_000),
      body: JSON.stringify({
        text,
        voice_id: VOICE_ID,
        stability: 0.5,
        enable_sync_mode: true,
        enable_base64_output: true,
      }),
    }),
  );
  if (!tts) continue;
  const body = await tts.json().catch(() => null);
  const data = body?.data;
  const output: string | undefined = data?.outputs?.[0];
  const isUrl = output?.startsWith("http");
  const bytes = output && !isUrl ? Buffer.from(output, "base64").length : 0;
  console.log(
    `${data?.status === "completed" && (bytes > 1000 || isUrl) ? "OK  " : "FAIL"}  voice ${language}: HTTP ${tts.status}, status=${data?.status ?? "-"}, ${isUrl ? "returned a URL" : `audio bytes=${bytes}`}${data?.error ? `, error=${String(data.error).slice(0, 80)}` : ""}${body?.code && body.code !== 200 ? `, code=${body.code}` : ""}`,
  );
  if (data?.id) {
    const deleted = await fetch("https://api.wavespeed.ai/api/v3/predictions/delete", {
      method: "POST",
      headers: auth,
      body: JSON.stringify({ ids: [data.id] }),
      signal: AbortSignal.timeout(15_000),
    }).catch(() => null);
    console.log(`      deleted voice task: HTTP ${deleted?.status ?? "no response"}`);
  }
}
