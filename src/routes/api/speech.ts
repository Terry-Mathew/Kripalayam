import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { usablePlaybackSecret, verifyPlayback } from "@/lib/signing";
import { checkRateLimit } from "@/lib/rate-limit.server";
import { sourcedPassages } from "@/lib/scripture";
import { speechRequest } from "@/lib/speech";
const body = z.object({
  part: z.enum(["prayer", "scripture"]),
  spoken: z.string().min(1).max(3000),
  language: z.enum(["en", "ml"]),
  passageId: z.string().max(80).nullable(),
  expires: z.number().int(),
  signature: z.string().length(64),
});
const noStore = { "Cache-Control": "no-store" };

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
        const signingSecret = process.env["PLAYBACK_SIGNING_SECRET"];
        const voiceKey = process.env["ELEVENLABS_API_KEY"];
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
        const parsed = body.safeParse(await request.json().catch(() => null));
        if (!parsed.success)
          return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
        const claim = parsed.data;
        // Speak only prayer text Kripalayam validated and signed.
        if (!(await verifyPlayback(signingSecret, claim, claim.signature)))
          return Response.json({ error: "expired" }, { status: 403, headers: noStore });
        let text = claim.spoken;
        if (claim.part === "scripture") {
          const translation = claim.language === "ml" ? "irv_ml" : "web_en";
          const passage = sourcedPassages.find(
            (item) => item.id === claim.passageId && item.translation === translation,
          );
          if (!passage)
            return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
          text = `[reverently] ${scriptureIntro(claim.language, passage)}\n\n[calmly] ${passage.text}`;
        }
        // The owner's ElevenLabs account speaks the chosen voice directly.
        const speech = speechRequest(text, claim.language);
        const upstream = await fetch(speech.url, {
          method: "POST",
          headers: {
            "xi-api-key": voiceKey,
            "Content-Type": "application/json",
            Accept: "audio/mpeg",
          },
          body: JSON.stringify(speech.body),
        }).catch(() => null);
        if (!upstream)
          return Response.json({ error: "unavailable" }, { status: 502, headers: noStore });
        if (!upstream.ok) {
          await upstream.body?.cancel();
          // 403 is reserved for an expired playback grant; provider key problems are 502.
          const status = upstream.status === 402 || upstream.status === 429 ? upstream.status : 502;
          return Response.json(
            { error: status === 402 ? "credits" : status === 429 ? "busy" : "unavailable" },
            { status, headers: noStore },
          );
        }
        return new Response(upstream.body, {
          status: 200,
          headers: {
            "Content-Type": upstream.headers.get("content-type") ?? "audio/mpeg",
            ...noStore,
          },
        });
      },
    },
  },
});
