import { PrayerPlayer } from "@/components/prayer-player";
import { SupportNote } from "@/components/support-note";
import type { PrayerResultData } from "@/hooks/use-prayer-session";
import type { Language } from "@/lib/prayer";

// The headings follow the interface language. The prayer and its player stay in the language the
// prayer was written in, because the listening grant is signed for that language only.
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
  return (
    <div className="prayer-sheet animate-arrive">
      <h2 className="prayer-label">{ml ? "നിങ്ങൾക്കായുള്ള പ്രാർത്ഥന" : "A prayer for you"}</h2>
      <div className="prayer-prose my-6 space-y-5 text-base leading-7" lang={result.language}>
        {result.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {supportNote && <SupportNote ml={ml} />}
      <div className="mt-4" lang={result.language}>
        <PrayerPlayer language={result.language} grant={result.grant} />
      </div>
      <details className="mt-4 text-xs leading-5 text-muted-foreground">
        <summary className="cursor-pointer">
          {ml ? "അയച്ചത് (വ്യക്തിവിവരങ്ങൾ ഇല്ലാതെ)" : "What was shared (without personal details)"}
        </summary>
        <p className="mt-2 whitespace-pre-wrap rounded-md bg-secondary p-3">{result.shared}</p>
        <p className="mt-2">
          {ml
            ? "AI സഹായത്തോടെ എഴുതിയത്. വിവേകത്തോടെ വായിക്കുക. നിങ്ങളുടെ വൈദികനോ പാസ്റ്റർക്കോ പകരമല്ല."
            : "Written with AI. Read with discernment; it is not a substitute for your pastor or priest."}
        </p>
      </details>
    </div>
  );
}
