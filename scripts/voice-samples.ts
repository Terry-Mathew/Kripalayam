// Makes short priest-voice samples on several WaveSpeed voice models so the owner can listen and choose.
// Run: bun scripts/voice-samples.ts <output-folder>
// Uses fixed, invented prayer text. Deletes each WaveSpeed task after downloading.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const key = process.env["WAVESPEED_API_KEY"];
const out = process.argv[2];
if (!key || !out)
  throw new Error(
    "Usage: bun scripts/voice-samples.ts <output-folder> (WAVESPEED_API_KEY in .env.local)",
  );
mkdirSync(out, { recursive: true });
const headers = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
const api = "https://api.wavespeed.ai/api/v3";

const text = {
  en: "Loving Father, I bring before You Your child, who is carrying a heavy heart tonight. Hold them close, quiet their fears, and let them feel Your peace in this hour. Give them strength for the morning, and surround them with people who love them. Amen.",
  ml: "സ്നേഹമുള്ള പിതാവേ, ഇന്ന് രാത്രി ഭാരമുള്ള ഹൃദയവുമായി ഇരിക്കുന്ന അങ്ങയുടെ ഈ പൈതലിനെ ഞാൻ അങ്ങയുടെ സന്നിധിയിൽ സമർപ്പിക്കുന്നു. അവരുടെ ഭയങ്ങളെ ശാന്തമാക്കി, ഈ നിമിഷം അങ്ങയുടെ സമാധാനം അനുഭവിക്കാൻ ഇടയാക്കണമേ. ആമേൻ.",
};
const priest =
  "A warm, gentle, elderly Kerala Catholic priest in his sixties with a deep, calm, low voice, praying slowly and reverently in a quiet chapel, with soft pauses between sentences";

type Sample = { file: string; model: string; body: Record<string, unknown> };
const samples: Sample[] = [];
for (const lang of ["en", "ml"] as const) {
  samples.push(
    {
      file: `1-elevenlabs-v3-current-${lang}.mp3`,
      model: "elevenlabs/eleven-v3",
      body: { text: "[calmly] " + text[lang], voice_id: "9vXHtvwThRIkqqC4GqoK", stability: 0.5 },
    },
    {
      file: `2-seed-audio-1.5-priest-${lang}.mp3`,
      model: "bytedance/seed-audio-1.5/text-to-audio",
      body: {
        prompt: `${priest}${lang === "ml" ? ", speaking Malayalam" : ", speaking English with a soft Indian accent"}, says: "${text[lang]}"`,
        duration: lang === "ml" ? 30 : 25,
      },
    },
    {
      file: `3-omnivoice-elderly-indian-${lang}.mp3`,
      model: "wavespeed-ai/omnivoice/text-to-speech",
      body: {
        text: text[lang],
        voice_description: "male, elderly, low pitch, indian accent",
        speed: 0.9,
      },
    },
  );
}
samples.push({
  file: "4-minimax-2.8-hd-gentle-man-en.mp3",
  model: "minimax/speech-2.8-hd",
  body: { text: text.en, voice_id: "English_Gentle-voiced_man", emotion: "neutral", speed: 0.9 },
});

for (const sample of samples) {
  const start = Date.now();
  const response = await fetch(`${api}/${sample.model}`, {
    method: "POST",
    headers,
    body: JSON.stringify({ ...sample.body, enable_sync_mode: true }),
    signal: AbortSignal.timeout(120_000),
  }).catch(() => null);
  const json = await response?.json().catch(() => null);
  const data = json?.data;
  const url: string | undefined = data?.outputs?.[0];
  if (url?.startsWith("http")) {
    const audio = new Uint8Array(await (await fetch(url)).arrayBuffer());
    writeFileSync(join(out, sample.file), audio);
  }
  console.log(
    `${sample.file}: ${data?.status ?? "failed"} ${url ? "" : String(data?.error ?? json?.message ?? "").slice(0, 100)} ${Date.now() - start} ms`,
  );
  if (data?.id)
    await fetch(`${api}/predictions/delete`, {
      method: "POST",
      headers,
      body: JSON.stringify({ ids: [data.id] }),
    });
}
