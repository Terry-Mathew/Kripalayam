import { useEffect, useRef, useState } from "react";
import { AudioLines, Loader2, Pause, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Language } from "@/lib/prayer";

export type PlaybackGrant = {
  spoken: string;
  passageId: string | null;
  expires: number;
  signature: string;
};
type Status =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "error"
  | "expired"
  | "credits"
  | "busy"
  | "timeout"
  | "offline";
const PAUSE_BEFORE_SCRIPTURE_MS = 1200;

// Maps a failed speech response to the state the listener sees. 429 means the
// voice service is busy; 504 means it took too long; anything else is generic.
function statusForFailure(httpStatus: number): Status {
  if (httpStatus === 403) return "expired";
  if (httpStatus === 402) return "credits";
  if (httpStatus === 429) return "busy";
  if (httpStatus === 504) return "timeout";
  return "error";
}

// The browser reports offline only when it knows there is no network.
function isOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

// Calm, fixed messages. None of them name the cause or repeat any prayer text.
function failureMessage(status: Status, ml: boolean): string | null {
  switch (status) {
    case "expired":
      return ml
        ? "ഈ പ്രാർത്ഥനയുടെ ശ്രവണസമയം കഴിഞ്ഞു. പുതിയ പ്രാർത്ഥന ആരംഭിക്കുക."
        : "Listening for this prayer has expired. Please start a new prayer.";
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

// Audio stays in memory as object URLs and is released when the prayer is cleared.
export function PrayerPlayer({ language, grant }: { language: Language; grant: PlaybackGrant }) {
  const ml = language === "ml";
  const [status, setStatus] = useState<Status>("idle");
  const [segment, setSegment] = useState<"prayer" | "scripture">("prayer");
  const [progress, setProgress] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const urls = useRef<{ prayer?: Promise<string | null>; scripture?: Promise<string | null> }>({});
  const created = useRef<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
      audio.current?.pause();
      audio.current = null;
      created.current.forEach((url) => URL.revokeObjectURL(url));
      created.current = [];
    };
  }, []);

  function fetchPart(part: "prayer" | "scripture") {
    return fetch("/api/speech", {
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
    })
      .then(async (response) => {
        if (!response.ok) {
          // Only the prayer's failure changes the screen. A failed scripture request
          // must not replace "playing" with a message, or the button would restart the prayer.
          if (part === "prayer" && alive.current) setStatus(statusForFailure(response.status));
          return null;
        }
        const url = URL.createObjectURL(await response.blob());
        created.current.push(url);
        return url;
      })
      .catch(() => {
        if (part === "prayer" && alive.current) setStatus(isOffline() ? "offline" : "error");
        return null;
      });
  }

  function playUrl(url: string, which: "prayer" | "scripture") {
    const element = new Audio(url);
    audio.current = element;
    setSegment(which);
    setProgress(0);
    element.ontimeupdate = () =>
      setProgress(element.duration ? element.currentTime / element.duration : 0);
    element.onended = () => {
      if (which === "prayer" && urls.current.scripture) {
        timer.current = setTimeout(async () => {
          const next = await urls.current.scripture;
          if (!alive.current || audio.current !== element) return;
          if (next) playUrl(next, "scripture");
          else setStatus("idle");
        }, PAUSE_BEFORE_SCRIPTURE_MS);
      } else {
        setStatus("idle");
        setProgress(0);
        setSegment("prayer");
      }
    };
    void element
      .play()
      .then(() => setStatus("playing"))
      .catch(() => setStatus("error"));
  }

  async function listen() {
    if (status === "playing") {
      audio.current?.pause();
      setStatus("paused");
      return;
    }
    if (status === "paused" && audio.current) {
      void audio.current.play();
      setStatus("playing");
      return;
    }
    // Audio already in memory can replay offline; only a new download needs the network.
    if (!urls.current.prayer && isOffline()) {
      setStatus("offline");
      return;
    }
    setStatus("loading");
    urls.current.prayer ??= fetchPart("prayer");
    if (grant.passageId) urls.current.scripture ??= fetchPart("scripture");
    const url = await urls.current.prayer;
    if (!alive.current) return;
    if (url) playUrl(url, "prayer");
    else urls.current = {};
  }

  function stop() {
    if (timer.current) clearTimeout(timer.current);
    audio.current?.pause();
    audio.current = null;
    setStatus("idle");
    setProgress(0);
    setSegment("prayer");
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
    <div className="space-y-3">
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
        <div aria-live="polite">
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
      {notice && (
        <p role="status" className="text-xs leading-5 text-muted-foreground">
          {notice}
        </p>
      )}
      <p className="text-[11px] text-muted-foreground">
        {ml ? "പേരുകൾ ഇല്ലാതെയാണ് ശബ്ദത്തിനായി അയയ്ക്കുന്നത്" : "Spoken without names"} · Powered by
        ElevenLabs
      </p>
    </div>
  );
}
