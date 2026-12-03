import { useEffect, useRef } from "react";
import { PrayerActions } from "@/components/prayer-actions";
import { PrayerPlayer } from "@/components/prayer-player";
import { SupportNote } from "@/components/support-note";
import { usePrayerAudio } from "@/hooks/use-prayer-audio";
import type { PrayerResultData } from "@/hooks/use-prayer-session";
import type { Language } from "@/lib/prayer";
import { aiDisclaimer } from "@/lib/prayer-copy";

// The headings and buttons follow the interface language. The prayer, its player and its saved
// files stay in the language the prayer was written in, because the listening grant is signed for
// that language only. Render with a key per prayer, so each prayer owns its own voice.
export function PrayerResult({
  language,
  result,
  supportNote,
}: {
  language: Language;
  result: PrayerResultData;
  supportNote: boolean;
}) {
  const ml = language === "ml";
  const audio = usePrayerAudio(result.language, result.grant);
  const heading = useRef<HTMLHeadingElement>(null);
  // A new prayer takes the reader to its title. The page does the scrolling.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="prayer-sheet animate-arrive">
      <h2 ref={heading} tabIndex={-1} className="prayer-label prayer-heading">
        {ml ? "നിങ്ങൾക്കായുള്ള പ്രാർത്ഥന" : "A prayer for you"}
      </h2>
      <div className="prayer-prose my-6 space-y-5 text-base leading-7" lang={result.language}>
        {result.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {supportNote && <SupportNote ml={ml} />}
      <div className="mt-4" lang={result.language}>
        <PrayerPlayer language={result.language} audio={audio} />
      </div>
      <PrayerActions
        language={language}
        prayerLanguage={result.language}
        paragraphs={result.paragraphs}
        audio={audio}
      />
      <details className="mt-4 text-xs leading-5 text-muted-foreground">
        <summary className="cursor-pointer">
          {ml ? "അയച്ചത് (വ്യക്തിവിവരങ്ങൾ ഇല്ലാതെ)" : "What was shared (without personal details)"}
        </summary>
        <p className="mt-2 whitespace-pre-wrap rounded-md bg-secondary p-3">{result.shared}</p>
        <p className="mt-2">{aiDisclaimer[language]}</p>
      </details>
    </div>
  );
}
