import { useEffect, useRef, useState } from "react";
import { AudioLines, Loader2, Pause, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  isOffline,
  type AudioLoad,
  type AudioPart,
  type PrayerAudio,
  type VoiceFailure,
} from "@/hooks/use-prayer-audio";
import type { Language } from "@/lib/prayer";

type Status = "idle" | "loading" | "playing" | "paused" | VoiceFailure;
const PAUSE_BEFORE_SCRIPTURE_MS = 1200;
// A real file on this site: the content policy allows sound from here and from blobs, not data URIs.
const SILENCE_URL = "/audio/silence.mp3";

// Calm, fixed messages. None of them name the cause or repeat any prayer text.
// The Malayalam "used" and "service-paused" wording awaits native review.
function failureMessage(status: Status, ml: boolean): string | null {
  switch (status) {
    case "expired":
      return ml
        ? "ഈ പ്രാർത്ഥനയുടെ ശ്രവണസമയം കഴിഞ്ഞു. പുതിയ പ്രാർത്ഥന ആരംഭിക്കുക."
        : "Listening for this prayer has expired. Please start a new prayer.";
    case "used":
      return ml
        ? "ഈ പ്രാർത്ഥനയുടെ ശബ്ദം ഇതിനകം കേട്ടുകഴിഞ്ഞു. പ്രാർത്ഥന ഇവിടെ വായിക്കാം."
        : "This prayer's voice has already been played. You can still read it here.";
    case "service-paused":
      return ml
        ? "ശബ്ദസേവനം ഇപ്പോൾ താൽക്കാലികമായി നിർത്തിവച്ചിരിക്കുന്നു. പ്രാർത്ഥന ഇവിടെ വായിക്കാം."
        : "The voice is paused for now. You can still read the prayer here.";
    case "credits":
      return ml
        ? "ശബ്ദസേവനം ഇപ്പോൾ ലഭ്യമല്ല. പിന്നീട് ശ്രമിക്കുക."
        : "The voice is unavailable right now. Please try again later.";
    case "busy":
      return ml
        ? "ശബ്ദസേവനം ഇപ്പോൾ തിരക്കിലാണ്. ഒരു മിനിറ്റിനു ശേഷം വീണ്ടും ശ്രമിക്കുക."
        : "The voice service is busy right now. Please try again in a minute.";
    case "timeout":
      return ml
        ? "ശബ്ദം തയ്യാറാകാൻ കൂടുതൽ സമയമെടുത്തു. വീണ്ടും ശ്രമിക്കുക, അല്ലെങ്കിൽ പ്രാർത്ഥന വായിക്കുക."
        : "The voice took too long to get ready. Please try again, or read the prayer.";
    case "offline":
      return ml
        ? "ഇന്റർനെറ്റ് ബന്ധമില്ല. ബന്ധം വരുമ്പോൾ വീണ്ടും ശ്രമിക്കുക. പ്രാർത്ഥന വായിക്കാം."
        : "You seem to be offline. Connect to the internet and try again, or read the prayer.";
    case "error":
      return ml
        ? "ശബ്ദം ഇപ്പോൾ ലഭ്യമല്ല. പ്രാർത്ഥന വായിക്കാം, അല്ലെങ്കിൽ വീണ്ടും ശ്രമിക്കുക."
        : "The voice couldn’t start just now. You can read the prayer or try again.";
    default:
      return null;
  }
}

export function PrayerPlayer({ language, audio }: { language: Language; audio: PrayerAudio }) {
  const ml = language === "ml";
  const [status, setStatus] = useState<Status>("idle");
  const [segment, setSegment] = useState<AudioPart>("prayer");
  const [progress, setProgress] = useState(0);
  // One element for the whole prayer: a browser's permission to play belongs to the element.
  const element = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Every new start, stop, or removal moves this on, so older callbacks do nothing.
  const run = useRef(0);

  useEffect(() => {
    return () => {
      run.current += 1;
      clearTimeout(timer.current);
      element.current?.pause();
    };
  }, []);

  function sound() {
    return (element.current ??= new Audio());
  }

  // Browsers let only a tap start sound, and the voice arrives long after the tap. Playing a silent
  // file inside the tap keeps this element allowed to play when the voice is ready.
  function unlock() {
    const player = sound();
    player.onended = null;
    player.ontimeupdate = null;
    player.src = SILENCE_URL;
    // Swapping in the voice interrupts the silence, which rejects this promise. That is expected.
    void player.play()?.catch(() => {});
  }

  function rest() {
    setStatus("idle");
    setProgress(0);
    setSegment("prayer");
  }

  function play(url: string, part: AudioPart, token: number, next: Promise<AudioLoad> | null) {
    const player = sound();
    player.src = url;
    setSegment(part);
    setProgress(0);
    player.ontimeupdate = () =>
      setProgress(player.duration ? player.currentTime / player.duration : 0);
    player.onended = () => {
      if (!next) return rest();
      timer.current = setTimeout(async () => {
        const scripture = await next;
        if (run.current !== token) return;
        if ("clip" in scripture) play(scripture.clip.url, "scripture", token, null);
        else rest();
      }, PAUSE_BEFORE_SCRIPTURE_MS);
    };
    player.play().then(
      () => {
        if (run.current === token) setStatus("playing");
      },
      () => {
        if (run.current !== token) return;
        // Only the prayer's failure changes the screen. The prayer has been heard by the time
        // Scripture starts, so a Scripture failure just ends the listening.
        if (part === "prayer") setStatus("error");
        else rest();
      },
    );
  }

  async function listen() {
    if (status === "playing") {
      element.current?.pause();
      setStatus("paused");
      return;
    }
    if (status === "paused" && element.current) {
      void element.current.play();
      setStatus("playing");
      return;
    }
    const cached = audio.prayerClip;
    // Audio already in memory can replay offline; only a new download needs the network.
    if (!cached && isOffline()) {
      setStatus("offline");
      return;
    }
    const token = ++run.current;
    clearTimeout(timer.current);
    setStatus("loading");
    // Everything up to the first await runs inside the tap.
    if (!cached) unlock();
    // A failed Scripture request must not replace "playing" with a message, so its result is only
    // looked at when the prayer ends.
    const scripture = audio.hasScripture ? audio.load("scripture") : null;
    if (cached) {
      play(cached.url, "prayer", token, scripture);
      return;
    }
    const result = await audio.load("prayer");
    if (run.current !== token) return;
    if ("clip" in result) play(result.clip.url, "prayer", token, scripture);
    else setStatus(result.failure);
  }

  function stop() {
    run.current += 1;
    clearTimeout(timer.current);
    element.current?.pause();
    rest();
  }

  const active = status === "playing" || status === "paused";
  const notice = failureMessage(status, ml);
  const label =
    status === "loading"
      ? ml
        ? "ശബ്ദം തയ്യാറാക്കുന്നു…"
        : "Preparing the voice…"
      : status === "playing"
        ? ml
          ? "താൽക്കാലികമായി നിർത്തുക"
          : "Pause"
        : status === "paused"
          ? ml
            ? "തുടരുക"
            : "Resume"
          : ml
            ? "പ്രാർത്ഥന ശ്രവിക്കുക"
            : "Listen to this prayer";
  const Icon =
    status === "loading"
      ? Loader2
      : status === "playing"
        ? Pause
        : status === "paused"
          ? Play
          : AudioLines;
  return (
    <div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          className="flex-1"
          disabled={status === "loading"}
          onClick={() => void listen()}
        >
          <Icon className={status === "loading" ? "animate-spin" : ""} />
          {label}
        </Button>
        {active && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={ml ? "നിർത്തുക" : "Stop"}
            title={ml ? "നിർത്തുക" : "Stop"}
            onClick={stop}
          >
            <Square />
          </Button>
        )}
      </div>
      {active && (
        <div className="mt-3" aria-live="polite">
          <div className="h-1 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full bg-primary transition-[width]"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            {segment === "prayer" ? (ml ? "പ്രാർത്ഥന" : "Prayer") : ml ? "തിരുവചനം" : "Scripture"}
          </p>
        </div>
      )}
      {/* Always mounted: screen readers announce changes inside a live region they already know. */}
      <div role="status" aria-live="polite" aria-atomic="true">
        {notice && <p className="mt-3 text-xs leading-5 text-muted-foreground">{notice}</p>}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        {ml ? "പേരുകൾ ഇല്ലാതെയാണ് ശബ്ദത്തിനായി അയയ്ക്കുന്നത്" : "Spoken without names"} · Powered by
        ElevenLabs
      </p>
    </div>
  );
}
