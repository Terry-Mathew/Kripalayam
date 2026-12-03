import { useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/prayer";

export type PlaybackGrant = {
  spoken: string;
  passageId: string | null;
  expires: number;
  signature: string;
};

export type AudioPart = "prayer" | "scripture";

export type VoiceFailure =
  "expired" | "used" | "service-paused" | "credits" | "busy" | "timeout" | "offline" | "error";

export type AudioClip = { blob: Blob; url: string };

export type AudioLoad = { clip: AudioClip } | { failure: VoiceFailure };

// The browser reports offline only when it knows there is no network.
export function isOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

// 403 covers two cases that need different words: the grant ran out of time, or both of its uses
// are spent. 503 is the owner's kill switch.
async function failureFor(response: Response): Promise<VoiceFailure> {
  if (response.status === 403) {
    const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
    return body?.error === "used" ? "used" : "expired";
  }
  if (response.status === 402) return "credits";
  if (response.status === 429) return "busy";
  if (response.status === 503) return "service-paused";
  if (response.status === 504) return "timeout";
  return "error";
}

// The single owner of one prayer's voice. Each part is bought at most once and then kept in memory,
// for listening, sharing and saving. Give the owning component a key per prayer, so a new prayer
// starts empty. Object URLs are released only when the prayer leaves the screen: releasing one
// right after a download click can cancel the download.
export function usePrayerAudio(language: Language, grant: PlaybackGrant) {
  const requests = useRef<Partial<Record<AudioPart, Promise<AudioLoad>>>>({});
  const clips = useRef<Partial<Record<AudioPart, AudioClip>>>({});
  // Held in state as well, so the save button appears when the voice arrives.
  const [prayerClip, setPrayerClip] = useState<AudioClip | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      Object.values(clips.current).forEach((clip) => URL.revokeObjectURL(clip.url));
      clips.current = {};
      requests.current = {};
    };
  }, []);

  async function request(part: AudioPart): Promise<AudioLoad> {
    try {
      const response = await fetch("/api/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          part,
          spoken: grant.spoken,
          language,
          passageId: grant.passageId,
          expires: grant.expires,
          signature: grant.signature,
        }),
      });
      if (!response.ok) return { failure: await failureFor(response) };
      const blob = await response.blob();
      // The prayer was cleared while the voice was on its way: keep nothing.
      if (!alive.current) return { failure: "error" };
      const clip = { blob, url: URL.createObjectURL(blob) };
      clips.current[part] = clip;
      if (part === "prayer") setPrayerClip(clip);
      return { clip };
    } catch {
      return { failure: isOffline() ? "offline" : "error" };
    }
  }

  // A failure forgets only the part that failed, so a retry never buys the other part again.
  function load(part: AudioPart): Promise<AudioLoad> {
    const existing = requests.current[part];
    if (existing) return existing;
    const next = request(part).then((result) => {
      if ("failure" in result) delete requests.current[part];
      return result;
    });
    requests.current[part] = next;
    return next;
  }

  return { load, prayerClip, hasScripture: grant.passageId !== null };
}

export type PrayerAudio = ReturnType<typeof usePrayerAudio>;
