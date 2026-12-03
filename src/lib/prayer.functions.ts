import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { assessLocalNeed } from "./prayer";
import { checkRateLimit } from "./rate-limit.server";
import { placeholderIds, protectNeed } from "./redact";
import { PLAYBACK_LIFETIME_MS, signPlayback, usablePlaybackSecret } from "./signing";
import { scriptureCategories } from "./scripture";
import { verifyTurnstile } from "./turnstile.server";

const input = z.object({
  need: z.string().trim().min(3).max(2000),
  language: z.enum(["en", "ml"]),
  tradition: z.enum(["catholic", "protestant"]),
  category: z.enum(scriptureCategories).nullable(),
  turnstileToken: z.string().min(1).max(2048),
});

export type PrayerResponse =
  | {
      status: "ok";
      prayer: string;
      spoken: string;
      passageId: string | null;
      expires: number;
      signature: string;
      supportNote: boolean;
    }
  | { status: "unsafe" | "unavailable" | "busy" | "credits" | "paused" | "human-check" };

export const requestPrayer = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }): Promise<PrayerResponse> => {
    setResponseHeader("Cache-Control", "no-store");
    // Defense in depth: the device already removed details; strip any contact details again and
    // re-run the local check. Unsafe requests are refused before any AI call. Self-harm or danger
    // language never blocks the prayer; it only adds the quiet helpline line (supportNote).
    const { turnstileToken, ...prayerInput } = data;
    const need = protectNeed(prayerInput.need).text;
    const local = assessLocalNeed(need);
    if (local === "unsafe") return { status: "unsafe" };
    // Kill switch: stops all spending on prayers. Unsafe requests are still answered as unsafe.
    if (process.env["PRAYER_ENABLED"] === "false") return { status: "paused" };
    const apiKey = process.env["WAVESPEED_API_KEY"];
    const signingSecret = process.env["PLAYBACK_SIGNING_SECRET"];
    const turnstileSecret = process.env["TURNSTILE_SECRET_KEY"];
    if (!apiKey || !usablePlaybackSecret(signingSecret) || !turnstileSecret)
      return { status: "unavailable" };
    const limit = await checkRateLimit("prayer", getRequestHeader("cf-connecting-ip"));
    if (limit === "limited") return { status: "busy" };
    if (limit === "unconfigured") return { status: "unavailable" };
    if (!(await verifyTurnstile(turnstileToken, turnstileSecret))) return { status: "human-check" };
    const { writePrayer } = await import("./prayer.server");
    const outcome = await writePrayer(
      { ...prayerInput, need, placeholders: placeholderIds(need) },
      apiKey,
    );
    if (outcome.status !== "ok") return outcome;
    const supportNote = outcome.supportNote || local === "crisis";
    const expires = Date.now() + PLAYBACK_LIFETIME_MS;
    const signature = await signPlayback(signingSecret, {
      spoken: outcome.spoken,
      language: prayerInput.language,
      passageId: outcome.passageId,
      expires,
    });
    return { ...outcome, supportNote, expires, signature };
  });
