import { ArrowRight, Cross, Loader2, Mic, RotateCcw, ShieldCheck } from "lucide-react";
import { SituationPicker } from "@/components/situation-picker";
import { Turnstile } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PrayerSession } from "@/hooks/use-prayer-session";
import type { Language } from "@/lib/prayer";
import { NEED_MAX_LENGTH, noticeCopy } from "@/lib/prayer-copy";

export function PrayerForm({ language, session }: { language: Language; session: PrayerSession }) {
  const ml = language === "ml";
  const { pending, notice } = session;
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <h1 id="need-heading" className="need-heading font-display">
          {ml ? "നിങ്ങളുടെ ഹൃദയത്തിൽ എന്താണ്?" : "What is on your heart?"}
        </h1>
        {session.canClear && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={ml ? "പുതിയ പ്രാർത്ഥന" : "Start a new prayer"}
            title={ml ? "പുതിയ പ്രാർത്ഥന" : "Start a new prayer"}
            onClick={session.clearSession}
          >
            <RotateCcw />
          </Button>
        )}
      </div>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {ml
          ? "നിങ്ങൾക്കോ പ്രിയപ്പെട്ട ഒരാൾക്കോ വേണ്ടി ഒരു നിമിഷം."
          : "A moment for you, or someone you love."}
      </p>

      <SituationPicker
        language={language}
        selected={session.category}
        onToggle={session.toggleCategory}
      />

      <form onSubmit={session.submit}>
        <div className="need-editor">
          <Textarea
            ref={session.inputRef}
            value={session.need}
            onChange={(event) => session.changeNeed(event.target.value)}
            aria-labelledby="need-heading"
            placeholder={
              ml
                ? "എന്റെ അമ്മ ആശുപത്രിയിലാണ്. എനിക്ക് ആശങ്ക തോന്നുന്നു..."
                : "My mother is in hospital, and I’m finding it hard to stay hopeful…"
            }
            className="need-textarea"
            maxLength={NEED_MAX_LENGTH}
            required
          />
          <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2">
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-gold-ink" />
              {ml ? "ഒന്നും സൂക്ഷിക്കുന്നില്ല" : "Nothing is saved"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              aria-label={ml ? "ശബ്ദം ഉപയോഗിക്കുക" : "Use your voice"}
              title={ml ? "ശബ്ദം ഉപയോഗിക്കുക" : "Use your voice"}
              className="text-primary"
              onClick={() => session.openDialog("audio")}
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
          value={session.names}
          onChange={(event) => session.setNames(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          placeholder={ml ? "ഉദാ: അരുൺ, മറിയം" : "e.g. Mary, Arun"}
          className="mt-2 h-10 bg-card"
        />
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {ml
            ? "അയയ്ക്കുന്നതിന് മുമ്പ് പേരുകളും ഫോൺ നമ്പറുകളും ആശുപത്രിയുടെ പേരുകളും ഈ ഉപകരണത്തിൽ വെച്ചുതന്നെ നീക്കം ചെയ്യും. പേരുകൾ നിങ്ങളുടെ സ്ക്രീനിൽ മാത്രം തിരികെ ചേർക്കും."
            : "Before anything is sent, names, phone numbers, and hospital names are removed on this device. Names are added back only on your screen."}{" "}
          <Button
            variant="link"
            type="button"
            className="h-auto p-0 text-xs font-normal"
            onClick={() => session.openDialog("privacy")}
          >
            {ml ? "കൂടുതൽ" : "How this works"}
          </Button>
        </p>
        <Turnstile {...session.humanCheck} />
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
            {!pending && <ArrowRight className="pray-arrow" />}
          </Button>
          <Button
            variant="ghost"
            type="button"
            onClick={session.showSample}
            className="sample-button text-muted-foreground"
          >
            {ml ? "മാതൃകാ പ്രാർത്ഥന" : "Read a sample prayer"}
          </Button>
        </div>
        {/* Always mounted: screen readers announce changes inside a live region they already know.
            The tradition notice appears beside the picker instead. */}
        <div role="status" aria-live="polite" aria-atomic="true">
          {notice && notice !== "tradition" && (
            <div className="mt-5 flex items-start gap-3 rounded-md border border-border bg-secondary p-4 text-sm leading-6">
              <ShieldCheck className="mt-1 size-4 shrink-0 text-primary" />
              <div>{noticeCopy[notice][language]}</div>
            </div>
          )}
        </div>
      </form>
    </>
  );
}
