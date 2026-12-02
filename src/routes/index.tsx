import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Cross,
  Flower2,
  Heart,
  HeartHandshake,
  HeartPulse,
  Leaf,
  Loader2,
  Mic,
  Navigation,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useServerFn } from "@tanstack/react-start";
import { PrayerPlayer, type PlaybackGrant } from "@/components/prayer-player";
import { Turnstile, type TurnstileState } from "@/components/turnstile";
import { requestPrayer } from "@/lib/prayer.functions";
import { protectNeed, restorePlaceholders } from "@/lib/redact";
import { PrayerDialog, type PrayerDialogKind } from "@/components/prayer-dialog";
import { ScriptureReading } from "@/components/scripture-reading";
import {
  assessLocalNeed,
  parseTradition,
  preferenceKeys,
  samplePrayer,
  traditionDetails,
  type Language,
  type Tradition,
} from "@/lib/prayer";
import sanctuary from "@/assets/kripalayam-sanctuary.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kripalayam — A Sanctuary of Grace" },
      {
        name: "description",
        content:
          "A compassionate Christian prayer companion in English and Malayalam. A quiet space for your heart, with care for privacy, Scripture, and safety.",
      },
      { property: "og:title", content: "Kripalayam — A Sanctuary of Grace" },
      {
        property: "og:description",
        content:
          "A quiet space for prayer in English and Malayalam, grounded in compassion and care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const situations = [
  { id: "health", en: "Health", ml: "ആരോഗ്യം", icon: HeartPulse },
  { id: "grief", en: "Grief", ml: "ദുഃഖം", icon: Heart },
  { id: "peace", en: "Peace", ml: "സമാധാനം", icon: Leaf },
  { id: "family", en: "Family", ml: "കുടുംബം", icon: Users },
  { id: "work", en: "Work", ml: "ജോലി", icon: BriefcaseBusiness },
  { id: "guidance", en: "Guidance", ml: "വഴികാട്ടൽ", icon: Navigation },
  { id: "thanks", en: "Thanksgiving", ml: "നന്ദി", icon: Flower2 },
] as const;

type Notice = "tradition" | "offline" | "human-check" | "unavailable" | "busy" | "credits";

// Calm, fixed messages. None of them repeat any prayer text.
// The Malayalam "human-check" and "offline" wording awaits native review.
const noticeCopy: Record<Notice, Record<Language, string>> = {
  tradition: {
    en: "Please choose your preferred Bible tradition first.",
    ml: "ആദ്യം ബൈബിൾ പാരമ്പര്യം തിരഞ്ഞെടുക്കുക.",
  },
  offline: {
    en: "You seem to be offline. Connect to the internet and try again, or read a sample prayer.",
    ml: "ഇന്റർനെറ്റ് ബന്ധമില്ല. ബന്ധം വരുമ്പോൾ വീണ്ടും ശ്രമിക്കുക. മാതൃകാ പ്രാർത്ഥന വായിക്കാം.",
  },
  "human-check": {
    en: "Just a moment, checking you're not a robot… Please try again in a few seconds.",
    ml: "ഒരു നിമിഷം, സുരക്ഷാ പരിശോധന നടക്കുകയാണ്… കുറച്ച് നിമിഷങ്ങൾക്ക് ശേഷം വീണ്ടും ശ്രമിക്കുക.",
  },
  busy: {
    en: "Many people are praying right now. Please try again in a moment.",
    ml: "ഇപ്പോൾ ധാരാളം പേർ പ്രാർത്ഥിക്കുന്നു. ഒരു നിമിഷം കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.",
  },
  credits: {
    en: "The prayer service is paused for now. You can read a sample prayer in the meantime.",
    ml: "പ്രാർത്ഥനാ സേവനം ഇപ്പോൾ താൽക്കാലികമായി ലഭ്യമല്ല. മാതൃകാ പ്രാർത്ഥന വായിക്കാം.",
  },
  unavailable: {
    en: "We couldn’t prepare a prayer we’re confident in just now, so nothing unchecked is shown. Please try again.",
    ml: "ഇപ്പോൾ പ്രാർത്ഥന തയ്യാറാക്കാൻ കഴിഞ്ഞില്ല. പരിശോധിക്കാത്ത വാക്കുകൾ കാണിക്കുന്നതിനേക്കാൾ നല്ലത് ഇതാണ്. വീണ്ടും ശ്രമിക്കുക.",
  },
};

// The browser reports offline only when it knows there is no network.
function isOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

function Index() {
  const [language, setLanguage] = useState<Language>("en");
  const [tradition, setTradition] = useState<Tradition | null>(null);
  const [need, setNeed] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [sample, setSample] = useState(false);
  const [names, setNames] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, setPending] = useState(false);
  // One human-check token per prayer request. It is spent on submit and a fresh one is requested.
  const [humanToken, setHumanToken] = useState<string | null>(null);
  const [humanCheck, setHumanCheck] = useState(0);
  const humanCheckState = useRef<TurnstileState>("loading");
  const turnstileSiteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"];
  const [result, setResult] = useState<{
    paragraphs: string[];
    shared: string;
    grant: PlaybackGrant;
  } | null>(null);
  // Self-harm or danger language adds one quiet helpline line; it never replaces the prayer.
  const [supportNote, setSupportNote] = useState(false);
  const requestCount = useRef(0);
  const pray = useServerFn(requestPrayer);
  const [dialog, setDialog] = useState<PrayerDialogKind>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const traditionRef = useRef<HTMLSelectElement>(null);
  const ml = language === "ml";
  const needsTradition = notice === "tradition";

  useEffect(() => {
    // Preferences are the only persistent data; never serialize session content.
    try {
      const savedLanguage = localStorage.getItem(preferenceKeys.language);
      if (savedLanguage === "en" || savedLanguage === "ml") setLanguage(savedLanguage);
      setTradition(parseTradition(localStorage.getItem(preferenceKeys.tradition)));
    } catch {
      /* Storage can be unavailable in a private browser. */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function changeLanguage(next: Language) {
    setLanguage(next);
    try {
      localStorage.setItem(preferenceKeys.language, next);
    } catch {
      /* In-memory preference still works. */
    }
  }
  function changeTradition(next: string) {
    const parsed = parseTradition(next);
    setTradition(parsed);
    setNotice(null);
    try {
      if (parsed) localStorage.setItem(preferenceKeys.tradition, parsed);
      else localStorage.removeItem(preferenceKeys.tradition);
    } catch {
      /* In-memory preference still works. */
    }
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
      if (humanCheckState.current === "error") setHumanCheck((count) => count + 1);
      setNotice("human-check");
      return;
    }
    const turnstileToken = humanToken;
    setHumanToken(null);
    setHumanCheck((count) => count + 1);
    // Names, places, and contact details are replaced on this device first.
    const protectedNeed = protectNeed(need, names.split(/[,،\n]/));
    const id = ++requestCount.current;
    setNotice(null);
    setResult(null);
    setPending(true);
    try {
      const response = await pray({
        data: {
          need: protectedNeed.text,
          language,
          tradition,
          category: category as (typeof situations)[number]["id"] | null,
          turnstileToken,
        },
      });
      if (id !== requestCount.current) return;
      if (response.status === "ok") {
        const paragraphs = restorePlaceholders(response.prayer, protectedNeed.placeholders)
          .split(/\n\s*\n/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean);
        setResult({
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="app-header">
        <div className="page-width flex min-h-20 items-center justify-between gap-4">
          <a href="/" className="brand-lockup" aria-label="Kripalayam home">
            <span className="brand-symbol">
              <Cross strokeWidth={1.35} />
            </span>
            <span className="font-display text-2xl">
              Kripalayam
              <span className="mt-0.5 block font-sans text-[10px] uppercase text-muted-foreground">
                Sanctuary of Grace
              </span>
            </span>
          </a>
          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-6">
            <span className="hidden text-sm font-medium text-primary sm:block">
              {ml ? "പ്രാർത്ഥന" : "Prayer"}
            </span>
            <Button
              variant="ghost"
              className="hidden text-muted-foreground sm:inline-flex"
              onClick={() => setDialog("privacy")}
            >
              {ml ? "ഞങ്ങളുടെ പ്രതിജ്ഞ" : "Our promise"}
            </Button>
            <Button
              variant="ghost"
              aria-label={ml ? "സഹായം" : "Find support"}
              className="help-button text-muted-foreground"
              onClick={() => setDialog("help")}
            >
              <HeartHandshake />
              <span>{ml ? "സഹായം" : "Find support"}</span>
            </Button>
          </nav>
        </div>
      </header>

      <section className="sanctuary-cover" aria-labelledby="app-title">
        <img
          src={sanctuary.url}
          alt="A quiet white chapel with a wooden cross and a garden beyond its open arch"
          className="sanctuary-photo"
          fetchPriority="high"
        />
        <div className="page-width relative z-10 py-10 sm:py-12">
          <div className="cover-copy">
            <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase text-primary">
              <Leaf className="size-3.5" />
              {ml ? "കൃപയുടെ സങ്കേതം" : "A sanctuary of grace"}
            </div>
            <h1
              id="app-title"
              className="font-display text-[54px] font-normal leading-[1.12] sm:text-[64px]"
            >
              Kripalayam
            </h1>
            <p className="mt-3 font-malayalam text-xl text-primary">കൃപാലയം</p>
            <p className="mt-5 text-base leading-7 text-cover-foreground sm:text-lg">
              {ml ? (
                <>
                  ഹൃദയത്തിലെ ഭാരം ഇവിടെ സമർപ്പിക്കാം.
                  <br />
                  നിങ്ങൾ അത് ഒറ്റയ്ക്ക് വഹിക്കേണ്ടതില്ല.
                </>
              ) : (
                <>
                  Bring what feels heavy.
                  <br />
                  You don’t have to carry it alone.
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      <main className="page-width pb-10 pt-8 sm:pt-10">
        <div className="preferences-row">
          <div className="flex flex-wrap items-end gap-3">
            <div className="language-control" role="group" aria-label="Prayer language">
              <Button
                variant="ghost"
                aria-pressed={!ml}
                onClick={() => changeLanguage("en")}
                className={!ml ? "language-active" : ""}
              >
                English
              </Button>
              <Button
                variant="ghost"
                aria-pressed={ml}
                onClick={() => changeLanguage("ml")}
                className={ml ? "language-active font-malayalam" : "font-malayalam"}
              >
                മലയാളം
              </Button>
            </div>
            <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:max-w-[360px]">
              {needsTradition && (
                <p
                  id="tradition-required"
                  role="alert"
                  className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium leading-6"
                >
                  {noticeCopy.tradition[language]}
                </p>
              )}
              <div
                className={`tradition-select ${needsTradition ? "bg-destructive/10 ring-4 ring-destructive/60" : ""}`}
              >
                <BookOpen className="size-4 shrink-0 text-muted-foreground" />
                <select
                  ref={traditionRef}
                  aria-label={ml ? "ബൈബിൾ പാരമ്പര്യം" : "Preferred Bible tradition"}
                  aria-invalid={needsTradition || undefined}
                  aria-describedby={needsTradition ? "tradition-required" : undefined}
                  value={tradition ?? ""}
                  onChange={(event) => changeTradition(event.target.value)}
                >
                  <option value="">
                    {ml ? "ബൈബിൾ പാരമ്പര്യം തിരഞ്ഞെടുക്കുക" : "Choose Bible tradition"}
                  </option>
                  <option value="catholic">
                    {ml
                      ? "പി.ഒ.സി. · കത്തോലിക്കാ / ഓർത്തഡോക്സ്"
                      : "Catholic / Orthodox · Catholic Edition"}
                  </option>
                  <option value="protestant">
                    {ml ? "IRV · പ്രൊട്ടസ്റ്റന്റ്" : "Protestant / Evangelical · WEB"}
                  </option>
                </select>
                <ChevronDown className="pointer-events-none size-3.5 shrink-0 text-muted-foreground" />
              </div>
            </div>
          </div>
          <span className="preview-label">
            <span className="preview-dot" />
            {ml ? "ആദ്യ പതിപ്പ്" : "Early preview"}
          </span>
        </div>

        <div className="prayer-layout">
          <section aria-labelledby="need-heading" className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 id="need-heading" className="font-display text-[32px] font-normal leading-snug">
                {ml ? "നിങ്ങളുടെ ഹൃദയത്തിൽ എന്താണ്?" : "What is on your heart?"}
              </h2>
              {(need || sample || category || result || names) && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={ml ? "പുതിയ പ്രാർത്ഥന" : "Start a new prayer"}
                  title={ml ? "പുതിയ പ്രാർത്ഥന" : "Start a new prayer"}
                  onClick={clearSession}
                >
                  <RotateCcw />
                </Button>
              )}
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              {ml
                ? "നിങ്ങൾക്കോ പ്രിയപ്പെട്ട ഒരാൾക്കോ വേണ്ടി ഒരു നിമിഷം."
                : "A moment for you, or someone you love."}
            </p>

            <div
              className="mb-5 mt-6 flex flex-wrap gap-2"
              role="group"
              aria-label={ml ? "പ്രാർത്ഥനയുടെ വിഷയം" : "Prayer situation"}
            >
              {situations.map(({ id, en, ml: malayalam, icon: Icon }) => (
                <Button
                  key={id}
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-pressed={category === id}
                  className={`situation-button ${category === id ? "situation-selected" : ""}`}
                  onClick={() => setCategory(category === id ? null : id)}
                >
                  <Icon strokeWidth={1.6} />
                  {ml ? malayalam : en}
                </Button>
              ))}
            </div>

            <form onSubmit={submit}>
              <div className="need-editor">
                <Textarea
                  ref={inputRef}
                  value={need}
                  onChange={(event) => {
                    setNeed(event.target.value);
                    setNotice(null);
                  }}
                  aria-labelledby="need-heading"
                  placeholder={
                    ml
                      ? "എന്റെ അമ്മ ആശുപത്രിയിലാണ്. എനിക്ക് ആശങ്ക തോന്നുന്നു..."
                      : "My mother is in hospital, and I’m finding it hard to stay hopeful…"
                  }
                  className="need-textarea"
                  required
                />
                <div className="flex items-center justify-between gap-3 border-t border-border/60 px-4 py-2">
                  <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <ShieldCheck className="size-3.5" />
                    {ml ? "ഒന്നും സൂക്ഷിക്കുന്നില്ല" : "Nothing is saved"}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    type="button"
                    aria-label={ml ? "ശബ്ദം ഉപയോഗിക്കുക" : "Use your voice"}
                    title={ml ? "ശബ്ദം ഉപയോഗിക്കുക" : "Use your voice"}
                    className="text-primary"
                    onClick={() => setDialog("audio")}
                  >
                    <Mic />
                  </Button>
                </div>
              </div>
              <label
                className="mt-4 block text-xs font-medium text-muted-foreground"
                htmlFor="private-names"
              >
                {ml
                  ? "പരാമർശിക്കുന്ന പേരുകൾ (ഈ ഉപകരണത്തിൽ മാത്രം)"
                  : "Names you mention (stay on this device)"}
              </label>
              <Input
                id="private-names"
                value={names}
                onChange={(event) => setNames(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder={ml ? "ഉദാ: അരുൺ, മറിയം" : "e.g. Mary, Arun"}
                className="mt-1.5 h-10 bg-card"
              />
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {ml
                  ? "അയയ്ക്കുന്നതിന് മുമ്പ് പേരുകളും ഫോൺ നമ്പറുകളും ആശുപത്രിയുടെ പേരുകളും ഈ ഉപകരണത്തിൽ വെച്ചുതന്നെ നീക്കം ചെയ്യും. പേരുകൾ നിങ്ങളുടെ സ്ക്രീനിൽ മാത്രം തിരികെ ചേർക്കും."
                  : "Before anything is sent, names, phone numbers, and hospital names are removed on this device. Names are added back only on your screen."}{" "}
                <Button
                  variant="link"
                  type="button"
                  className="h-auto p-0 text-xs font-normal"
                  onClick={() => setDialog("privacy")}
                >
                  {ml ? "കൂടുതൽ" : "How this works"}
                </Button>
              </p>
              <Turnstile
                siteKey={turnstileSiteKey}
                onToken={setHumanToken}
                onStateChange={(state) => {
                  humanCheckState.current = state;
                }}
                resetKey={humanCheck}
              />
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  size="lg"
                  className="pray-button"
                  disabled={pending}
                  aria-busy={pending}
                >
                  {pending ? <Loader2 className="animate-spin" /> : <Cross strokeWidth={1.5} />}
                  {pending
                    ? ml
                      ? "പ്രാർത്ഥന ഒരുക്കുന്നു…"
                      : "Preparing your prayer…"
                    : ml
                      ? "എനിക്കായി പ്രാർത്ഥിക്കുക"
                      : "Pray for me"}
                  {!pending && <ArrowRight className="ml-5" />}
                </Button>
                <Button
                  variant="ghost"
                  type="button"
                  onClick={showSample}
                  className="sample-button text-muted-foreground"
                >
                  {ml ? "മാതൃകാ പ്രാർത്ഥന" : "Read a sample prayer"}
                </Button>
              </div>
              {notice && !needsTradition && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-md border border-border bg-secondary p-4 text-sm leading-6"
                >
                  <ShieldCheck className="mt-1 size-4 shrink-0 text-primary" />
                  <div>{noticeCopy[notice][language]}</div>
                </div>
              )}
            </form>
            {supportNote && !result && <SupportNote ml={ml} />}
            <div className="mt-8 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <HeartHandshake className="mt-0.5 size-3.5 shrink-0" />
              <p>
                {ml
                  ? "പ്രാർത്ഥന ചികിത്സയ്ക്ക് പകരമല്ല."
                  : "Prayer accompanies care. It never replaces it."}{" "}
                <Button
                  variant="link"
                  className="h-auto p-0 text-xs font-normal"
                  onClick={() => setDialog("help")}
                >
                  {ml ? "സഹായം തേടുക" : "Reach out for support"}
                  <ArrowRight className="size-3" />
                </Button>
              </p>
            </div>
          </section>

          <aside
            ref={resultRef}
            className="reflection-column"
            aria-label={ml ? "പ്രാർത്ഥനയുടെ ഇടം" : "Prayer space"}
          >
            {pending ? (
              <div className="reflection-intro" role="status" aria-live="polite">
                <div className="reflection-mark">
                  <Loader2 className="size-9 animate-spin" strokeWidth={1.2} />
                </div>
                <p className="eyebrow mt-6 text-muted-foreground">
                  {ml ? "ഒരു നിമിഷം" : "A quiet moment"}
                </p>
                <h2 className="mt-4 font-display text-[26px] font-normal leading-[1.4]">
                  {ml ? "നിങ്ങൾക്കായി പ്രാർത്ഥന ഒരുക്കുന്നു…" : "Preparing a prayer for you…"}
                </h2>
                <p className="mx-auto mt-4 max-w-64 text-sm leading-7 text-muted-foreground">
                  {ml ? "ഒരു ദീർഘശ്വാസം എടുക്കുക." : "Take a slow breath while you wait."}
                </p>
              </div>
            ) : result ? (
              <div className="sample-prayer animate-arrive">
                <span className="eyebrow text-primary">
                  {ml ? "നിങ്ങൾക്കായുള്ള പ്രാർത്ഥന" : "A prayer for you"}
                </span>
                <div className="my-6 space-y-5 text-sm leading-7" lang={language}>
                  {result.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
                {supportNote && <SupportNote ml={ml} />}
                <PrayerPlayer language={language} grant={result.grant} />
                <details className="mt-4 text-[11px] leading-5 text-muted-foreground">
                  <summary className="cursor-pointer">
                    {ml
                      ? "അയച്ചത് (വ്യക്തിവിവരങ്ങൾ ഇല്ലാതെ)"
                      : "What was shared (without personal details)"}
                  </summary>
                  <p className="mt-2 whitespace-pre-wrap rounded-md bg-secondary p-3">
                    {result.shared}
                  </p>
                  <p className="mt-2">
                    {ml
                      ? "AI സഹായത്തോടെ എഴുതിയത്. വിവേകത്തോടെ വായിക്കുക. നിങ്ങളുടെ വൈദികനോ പാസ്റ്റർക്കോ പകരമല്ല."
                      : "Written with AI. Read with discernment; it is not a substitute for your pastor or priest."}
                  </p>
                </details>
              </div>
            ) : sample && tradition ? (
              <div className="sample-prayer animate-arrive">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="eyebrow text-primary">
                    {ml ? "മാതൃക · വ്യക്തിഗതമല്ല" : "Sample · Not personalised"}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={ml ? "മാതൃക അടയ്ക്കുക" : "Close sample prayer"}
                    title="Close sample prayer"
                    onClick={() => setSample(false)}
                  >
                    <X />
                  </Button>
                </div>
                <h2 className="font-display text-3xl">
                  {ml ? "കരുതലിനായുള്ള പ്രാർത്ഥന" : "A prayer for a weary heart"}
                </h2>
                <div className="my-6 space-y-5 text-sm leading-7">
                  {samplePrayer(language, tradition).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  {ml
                    ? "നിങ്ങളുടെ സ്വന്തം പ്രാർത്ഥന ശ്രവിക്കാനും കഴിയും."
                    : "Your own prayer can also be read aloud."}
                </p>
              </div>
            ) : (
              <div className="reflection-intro">
                <div className="reflection-mark">
                  <Flower2 className="size-10" strokeWidth={1} />
                </div>
                <p className="eyebrow mt-6 text-muted-foreground">
                  {ml ? "ഒരു നിശ്ശബ്ദ നിമിഷം" : "A moment of grace"}
                </p>
                <h2 className="mt-4 font-display text-[29px] font-normal leading-[1.4]">
                  {ml ? (
                    <>
                      എല്ലാം വാക്കുകളിൽ
                      <br />
                      പറയേണ്ടതില്ല.
                    </>
                  ) : (
                    <>
                      You don’t have to find
                      <br />
                      the perfect words.
                    </>
                  )}
                </h2>
                <p className="mx-auto mt-4 max-w-64 text-sm leading-7 text-muted-foreground">
                  {ml
                    ? "ആശങ്കയിലും കാത്തിരിപ്പിലും ക്ഷീണത്തിലും, നിങ്ങൾ കരുതലിന് അർഹരാണ്."
                    : "In the worry, the waiting, and the weariness, you are worthy of tenderness and care."}
                </p>
                <span className="reflection-divider" />
                <p className="text-xs italic text-muted-foreground">
                  {ml ? "ഓരോ നിമിഷവും, ഒരു ശ്വാസം വീതം." : "One moment. One breath. One prayer."}
                </p>
              </div>
            )}
            <div className="scripture-section">
              <div className="flex items-center gap-2 text-primary">
                <BookOpen className="size-4" strokeWidth={1.5} />
                <h3 className="text-sm font-medium">
                  {ml ? "തിരുവചനത്തിന്റെ ആശ്വാസം" : "Grounded in Scripture"}
                </h3>
              </div>
              <ScriptureReading
                key={`${language}-${tradition}-${category}-${result?.grant.passageId ?? ""}`}
                language={language}
                tradition={tradition}
                category={category}
                preferredId={result?.grant.passageId ?? null}
              />
              {tradition && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Check className="size-3 text-primary" />
                  {traditionDetails(language, tradition).label}
                </p>
              )}
              <Button
                variant="link"
                className="mt-2 h-auto p-0 text-xs font-normal"
                onClick={() => setDialog("scripture")}
              >
                {ml ? "തിരുവചനത്തെക്കുറിച്ച്" : "Our Scripture promise"}
                <ArrowRight className="size-3" />
              </Button>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t border-border bg-secondary/40">
        <div className="page-width flex flex-col justify-between gap-5 py-6 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            {ml ? "സ്നേഹത്തോടെ. വിശ്വാസത്തിൽ വേരൂന്നി." : "Made with compassion. Rooted in faith."}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Button
              variant="ghost"
              className="h-auto p-0 text-xs font-normal text-muted-foreground hover:bg-transparent"
              onClick={() => setDialog("privacy")}
            >
              <ShieldCheck className="size-3.5" />
              {ml ? "സ്വകാര്യത" : "Privacy first"}
            </Button>
            <Button
              variant="ghost"
              className="h-auto p-0 text-xs font-normal text-muted-foreground hover:bg-transparent"
              onClick={() => setDialog("scripture")}
            >
              <BookOpen className="size-3.5" />
              {ml ? "വിശ്വസനീയമായ വചനങ്ങൾ" : "Faithful Scripture"}
            </Button>
            <Button
              variant="ghost"
              className="h-auto p-0 text-xs font-normal text-muted-foreground hover:bg-transparent"
              onClick={() => setDialog("help")}
            >
              <HeartHandshake className="size-3.5" />
              {ml ? "മനുഷ്യസഹായം" : "Human support"}
            </Button>
          </div>
        </div>
      </footer>
      <PrayerDialog kind={dialog} language={language} onClose={() => setDialog(null)} />
    </div>
  );
}

// One quiet line, shown when the need mentions self-harm or danger. Kripalayam is a prayer app,
// not a crisis service: the prayer is always written, and this line points to real help.
function SupportNote({ ml }: { ml: boolean }) {
  return (
    <p
      className="mt-6 rounded-md border border-border bg-secondary/60 px-4 py-3 text-xs leading-6"
      role="note"
    >
      {ml
        ? "നിങ്ങൾ അപകടത്തിലാണെങ്കിലോ ജീവിതം അവസാനിപ്പിക്കാൻ ചിന്തിക്കുന്നുണ്ടെങ്കിലോ, ദയവായി "
        : "If you are in danger or thinking of ending your life, please call "}
      <a className="font-medium underline" href="tel:112">
        112
      </a>
      {ml ? " (അടിയന്തരം) അല്ലെങ്കിൽ ടെലി-മനസ് " : " (emergency) or Tele-MANAS "}
      <a className="font-medium underline" href="tel:14416">
        14416
      </a>
      {ml ? " (സൗജന്യം, എപ്പോഴും) വിളിക്കുക." : " (free, any time)."}
    </p>
  );
}
