import { useEffect, useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { PrayerDialogKind } from "@/components/prayer-dialog";
import type { TurnstileState } from "@/components/turnstile";
import { isOffline, type PlaybackGrant } from "@/hooks/use-prayer-audio";
import { useLanguage } from "@/lib/language";
import { assessLocalNeed, parseTradition, type Language, type Tradition } from "@/lib/prayer";
import { NEED_MAX_LENGTH, NEED_MIN_LENGTH, type Notice, type SituationId } from "@/lib/prayer-copy";
import { requestPrayer } from "@/lib/prayer.functions";
import { readTradition, saveTradition } from "@/lib/preferences";
import { protectNeed, restorePlaceholders } from "@/lib/redact";

export type PrayerResultData = {
  // The language the prayer was requested in. The playback grant is signed with it, so it must not
  // follow later changes to the interface language.
  language: Language;
  paragraphs: string[];
  shared: string;
  grant: PlaybackGrant;
};

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

// Everything about one visit's prayer. The need, names and prayer live only in React state and are
// never written to device storage; the Bible tradition preference is the only thing saved.
export function usePrayerSession() {
  const { language } = useLanguage();
  const [tradition, setTradition] = useState<Tradition | null>(null);
  const [need, setNeed] = useState("");
  const [names, setNames] = useState("");
  const [category, setCategory] = useState<SituationId | null>(null);
  const [sample, setSample] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<PrayerResultData | null>(null);
  // Self-harm or danger language adds one quiet helpline line; it never replaces the prayer.
  const [supportNote, setSupportNote] = useState(false);
  const [dialog, setDialog] = useState<PrayerDialogKind>(null);
  // One human-check token per prayer request. It is spent on submit and a fresh one is requested.
  const [humanToken, setHumanToken] = useState<string | null>(null);
  const [humanCheck, setHumanCheck] = useState(0);
  const humanCheckState = useRef<TurnstileState>("loading");
  const turnstileSiteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"];
  const requestCount = useRef(0);
  const pray = useServerFn(requestPrayer);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const traditionRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    setTradition(readTradition());
  }, []);

  function changeTradition(next: string) {
    const parsed = parseTradition(next);
    setTradition(parsed);
    setNotice(null);
    saveTradition(parsed);
  }

  function changeNeed(next: string) {
    setNeed(next);
    setNotice(null);
  }

  // A fresh token answers both human-check notices, so they leave by themselves.
  function receiveToken(token: string | null) {
    setHumanToken(token);
    if (token)
      setNotice((current) =>
        current === "human-check" || current === "human-check-failed" ? null : current,
      );
  }

  function followHumanCheck(state: TurnstileState) {
    humanCheckState.current = state;
    // "Just a moment" would be untrue once the check has failed.
    if (state === "error")
      setNotice((current) => (current === "human-check" ? "human-check-failed" : current));
  }

  function toggleCategory(id: SituationId) {
    setCategory((current) => (current === id ? null : id));
  }

  function clearSession() {
    requestCount.current += 1; // ignore any prayer still on its way
    setNeed("");
    setNames("");
    setCategory(null);
    setSample(false);
    setNotice(null);
    setDialog(null);
    setResult(null);
    setSupportNote(false);
    setPending(false);
    inputRef.current?.focus();
  }

  function reveal() {
    requestAnimationFrame(() =>
      resultRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" }),
    );
  }

  // The picker sits far above the buttons, so take the person to it. They must choose;
  // we never pick a tradition for them.
  function askForTradition() {
    setNotice("tradition");
    requestAnimationFrame(() => {
      traditionRef.current?.focus({ preventScroll: true });
      traditionRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setSample(false);
    const decision = assessLocalNeed(need);
    if (decision === "unsafe") {
      setDialog("unsafe");
      return;
    }
    setSupportNote(decision === "crisis");
    // Names, places, and contact details are replaced on this device first. The markers can be
    // longer than what they replace, so the limit applies to both versions.
    const protectedNeed = protectNeed(need, names.split(/[,،\n]/));
    if (need.trim().length < NEED_MIN_LENGTH) {
      setNotice("too-short");
      return;
    }
    if (Math.max(need.trim().length, protectedNeed.text.trim().length) > NEED_MAX_LENGTH) {
      setNotice("too-long");
      return;
    }
    if (!tradition) {
      askForTradition();
      return;
    }
    // Checked after the safety check above, which runs on this device and so works offline.
    if (isOffline()) {
      setNotice("offline");
      return;
    }
    // Without a human-check token the server would refuse, so stop here.
    if (!humanToken) {
      if (!turnstileSiteKey) {
        setNotice("unavailable");
        return;
      }
      // Restart only a failed check. Restarting a running one would make the wait longer.
      const failed = humanCheckState.current === "error";
      if (failed) setHumanCheck((count) => count + 1);
      setNotice(failed ? "human-check-failed" : "human-check");
      return;
    }
    const turnstileToken = humanToken;
    setHumanToken(null);
    setHumanCheck((count) => count + 1);
    const id = ++requestCount.current;
    setNotice(null);
    setResult(null);
    setPending(true);
    try {
      const response = await pray({
        data: { need: protectedNeed.text, language, tradition, category, turnstileToken },
      });
      if (id !== requestCount.current) return;
      if (response.status === "ok") {
        const paragraphs = restorePlaceholders(response.prayer, protectedNeed.placeholders)
          .split(/\n\s*\n/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean);
        setResult({
          language,
          paragraphs,
          shared: protectedNeed.text,
          grant: {
            spoken: response.spoken,
            passageId: response.passageId,
            expires: response.expires,
            signature: response.signature,
          },
        });
        if (response.supportNote) setSupportNote(true);
        reveal();
      } else if (response.status === "unsafe") setDialog("unsafe");
      else setNotice(response.status);
    } catch {
      if (id === requestCount.current) setNotice(isOffline() ? "offline" : "unavailable");
    } finally {
      if (id === requestCount.current) setPending(false);
    }
  }

  function showSample() {
    if (!tradition) {
      askForTradition();
      return;
    }
    setNotice(null);
    setResult(null);
    setSample(true);
    reveal();
  }

  return {
    tradition,
    changeTradition,
    need,
    changeNeed,
    names,
    setNames,
    category,
    toggleCategory,
    sample,
    showSample,
    closeSample: () => setSample(false),
    notice,
    pending,
    result,
    supportNote,
    dialog,
    openDialog: setDialog,
    closeDialog: () => setDialog(null),
    humanCheck: {
      siteKey: turnstileSiteKey,
      onToken: receiveToken,
      onStateChange: followHumanCheck,
      resetKey: humanCheck,
    },
    submit,
    canClear: Boolean(need || sample || category || result || names),
    clearSession,
    inputRef,
    resultRef,
    traditionRef,
  };
}

export type PrayerSession = ReturnType<typeof usePrayerSession>;
