import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { assessLocalNeed } from "./prayer";
import { placeholderIds, protectNeed } from "./redact";
import { PLAYBACK_LIFETIME_MS, signPlayback, usablePlaybackSecret } from "./signing";
import { scriptureCategories } from "./scripture";

const input = z.object({
  need: z.string().trim().min(3).max(2000),
  language: z.enum(["en", "ml"]),
  tradition: z.enum(["catholic", "protestant"]),
  category: z.enum(scriptureCategories).nullable(),
});

export type PrayerResponse =
  | {
      status: "ok";
      prayer: string;
      spoken: string;
      passageId: string | null;
      expires: number;
      signature: string;
    }
  | { status: "crisis" | "unsafe" | "unavailable" | "busy" | "credits" };

export const requestPrayer = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }): Promise<PrayerResponse> => {
    setResponseHeader("Cache-Control", "no-store");
    // Defense in depth: the device already removed details; strip any contact
    // details again and re-run the crisis prefilter before any AI call.
    const need = protectNeed(data.need).text;
    const local = assessLocalNeed(need);
    if (local !== "unavailable") return { status: local };
    const apiKey = process.env["OPENAI_API_KEY"];
    const signingSecret = process.env["PLAYBACK_SIGNING_SECRET"];
    if (!apiKey || !usablePlaybackSecret(signingSecret)) return { status: "unavailable" };
    const { writePrayer } = await import("./prayer.server");
    const outcome = await writePrayer(
      { ...data, need, placeholders: placeholderIds(need) },
      apiKey,
    );
    if (outcome.status !== "ok") return outcome;
    const expires = Date.now() + PLAYBACK_LIFETIME_MS;
    const signature = await signPlayback(signingSecret, {
      spoken: outcome.spoken,
      language: data.language,
      passageId: outcome.passageId,
      expires,
    });
    return { ...outcome, expires, signature };
  });
