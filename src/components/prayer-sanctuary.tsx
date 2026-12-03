import { ArrowRight, HeartHandshake } from "lucide-react";
import { PrayerDialog } from "@/components/prayer-dialog";
import { PrayerForm } from "@/components/prayer-form";
import { PrayerPreferences } from "@/components/prayer-preferences";
import { PrayerResult } from "@/components/prayer-result";
import {
  PendingReflection,
  RestingReflection,
  SampleReflection,
} from "@/components/reflection-states";
import { ScriptureAside } from "@/components/scripture-aside";
import { SupportNote } from "@/components/support-note";
import { Button } from "@/components/ui/button";
import { usePrayerSession } from "@/hooks/use-prayer-session";
import { useLanguage } from "@/lib/language";

// The prayer experience only. The site header and footer belong to the shared site shell, and this
// component stays free of the router so it can be rendered and tested on its own.
export function PrayerSanctuary() {
  const { language } = useLanguage();
  const ml = language === "ml";
  const session = usePrayerSession();
  const { tradition, result, supportNote } = session;

  return (
    <>
      <main className="prayer-main page-width">
        <PrayerPreferences
          tradition={tradition}
          onTraditionChange={session.changeTradition}
          needsTradition={session.notice === "tradition"}
          selectRef={session.traditionRef}
        />

        <div className="prayer-layout">
          <section aria-labelledby="need-heading" className="min-w-0">
            <PrayerForm language={language} session={session} />
            {supportNote && !result && <SupportNote ml={ml} />}
            <div className="mt-8 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <HeartHandshake className="mt-1 size-4 shrink-0 text-gold-ink" />
              <p>
                {ml
                  ? "പ്രാർത്ഥന ചികിത്സയ്ക്ക് പകരമല്ല."
                  : "Prayer accompanies care. It never replaces it."}{" "}
                <Button
                  variant="link"
                  className="h-auto p-0 text-xs font-normal"
                  onClick={() => session.openDialog("help")}
                >
                  {ml ? "സഹായം തേടുക" : "Reach out for support"}
                  <ArrowRight className="size-3" />
                </Button>
              </p>
            </div>
          </section>

          <aside
            ref={session.resultRef}
            className="reflection-column"
            aria-label={ml ? "പ്രാർത്ഥനയുടെ ഇടം" : "Prayer space"}
          >
            {session.pending ? (
              <PendingReflection language={language} />
            ) : result ? (
              <PrayerResult
                key={result.grant.signature}
                language={language}
                result={result}
                supportNote={supportNote}
              />
            ) : session.sample && tradition ? (
              <SampleReflection
                language={language}
                tradition={tradition}
                onClose={session.closeSample}
              />
            ) : (
              <RestingReflection language={language} />
            )}
            <ScriptureAside
              language={language}
              tradition={tradition}
              category={session.category}
              preferredId={result?.grant.passageId ?? null}
              onAbout={() => session.openDialog("scripture")}
            />
          </aside>
        </div>
      </main>
      <PrayerDialog kind={session.dialog} language={language} onClose={session.closeDialog} />
    </>
  );
}
