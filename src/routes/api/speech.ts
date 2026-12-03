import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { claimPlaybackUse } from "@/lib/playback-guard.server";
import { usablePlaybackSecret, verifyPlayback } from "@/lib/signing";
import { checkRateLimit } from "@/lib/rate-limit.server";
import { sourcedPassages } from "@/lib/scripture";
const body = z.object({
  part: z.enum(["prayer", "scripture"]),
  spoken: z.string().min(1).max(3000),
  language: z.enum(["en", "ml"]),
  passageId: z.string().max(80).nullable(),
  expires: z.number().int(),
  signature: z.string().length(64),
});
const noStore = { "Cache-Control": "no-store" };
// The longest request the app sends (3,000 Malayalam characters) is about 9 KB.
const MAX_SPEECH_BODY_BYTES = 16_384;

// Returns null when the body is over the limit. The declared length is checked first so an honest
// oversized request is never read; the real bytes are checked because the header can lie.
async function readLimitedBody(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_SPEECH_BODY_BYTES) return null;
  const text = await request.text().catch(() => "");
  return new TextEncoder().encode(text).byteLength > MAX_SPEECH_BODY_BYTES ? null : text;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function scriptureIntro(language: "en" | "ml", passage: (typeof sourcedPassages)[number]) {
  const book = passage.reference.replace(/\s+\d+:[\d-]+$/, "");
  const verses = passage.verseEnd > passage.verseStart;
  return language === "ml"
    ? `ദൈവവചനം. ${book}, അദ്ധ്യായം ${passage.chapter}, വാക്യം ${passage.verseStart}${verses ? ` മുതൽ ${passage.verseEnd} വരെ` : ""}.`
    : `A reading from ${book}, chapter ${passage.chapter}, verse${verses ? `s ${passage.verseStart} to ${passage.verseEnd}` : ` ${passage.verseStart}`}.`;
}

export const Route = createFileRoute("/api/speech")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Kill switch: stops all spending on voice.
        if (process.env["SPEECH_ENABLED"] === "false")
          return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
        const signingSecret = process.env["PLAYBACK_SIGNING_SECRET"];
        const voiceKey = process.env["WAVESPEED_API_KEY"];
        if (!voiceKey || !usablePlaybackSecret(signingSecret))
          return Response.json({ error: "unavailable" }, { status: 502, headers: noStore });
        const limit = await checkRateLimit(
          "speech",
          request.headers.get("cf-connecting-ip") ?? undefined,
        );
        if (limit === "unconfigured")
          return Response.json({ error: "unavailable" }, { status: 502, headers: noStore });
        if (limit === "limited")
          return Response.json({ error: "busy" }, { status: 429, headers: noStore });
        const text = await readLimitedBody(request);
        if (text === null)
          return Response.json({ error: "invalid" }, { status: 413, headers: noStore });
        const parsed = body.safeParse(parseJson(text));
        if (!parsed.success)
          return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
        const claim = parsed.data;
        // Speak only prayer text Kripalayam validated and signed.
        if (!(await verifyPlayback(signingSecret, claim, claim.signature)))
          return Response.json({ error: "expired" }, { status: 403, headers: noStore });
        // A valid grant could otherwise be replayed to buy voice until it expires.
        const use = await claimPlaybackUse(claim.signature, claim.part, claim.expires);
        if (use === "unconfigured")
          return Response.json({ error: "unavailable" }, { status: 502, headers: noStore });
        // "used" differs from "expired" so the listener is told the truth about why it stopped.
        if (use === "exhausted")
          return Response.json({ error: "used" }, { status: 403, headers: noStore });
        let words = claim.spoken;
        if (claim.part === "scripture") {
          const translation = claim.language === "ml" ? "irv_ml" : "web_en";
          const passage = sourcedPassages.find(
            (item) => item.id === claim.passageId && item.translation === translation,
          );
          if (!passage)
            return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
          words = `[reverently] ${scriptureIntro(claim.language, passage)}\n\n[calmly] ${passage.text}`;
        }
        // WaveSpeed speaks the owner's chosen ElevenLabs voice. The server module is
        // imported here so the key-handling code never reaches the browser bundle.
        const { synthesizeSpeech } = await import("@/lib/speech.server");
        const speech = await synthesizeSpeech(words, voiceKey);
        if (speech.status !== "ok") {
          // 403 is reserved for a playback grant that is expired or used up; provider problems are
          // 402/429/502/504, and 503 is the kill switch.
          const status =
            speech.status === "credits"
              ? 402
              : speech.status === "busy"
                ? 429
                : speech.status === "timeout"
                  ? 504
                  : 502;
          return Response.json({ error: speech.status }, { status, headers: noStore });
        }
        return new Response(speech.audio, {
          status: 200,
          headers: { "Content-Type": "audio/mpeg", ...noStore },
        });
      },
    },
  },
});
