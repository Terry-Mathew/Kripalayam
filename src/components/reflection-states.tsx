// What the prayer space shows before there is a personal prayer: resting, preparing, or a sample.
import { Flower2, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { samplePrayer, type Language, type Tradition } from "@/lib/prayer";

export function PendingReflection({ language }: { language: Language }) {
  const ml = language === "ml";
  return (
    <div className="reflection-intro" role="status" aria-live="polite">
      <div className="reflection-mark">
        <Loader2 className="size-10 animate-spin" strokeWidth={1.2} />
      </div>
      <p className="prayer-label mt-6">{ml ? "ഒരു നിമിഷം" : "A quiet moment"}</p>
      <h2 className="reflection-title font-display">
        {ml ? "നിങ്ങൾക്കായി പ്രാർത്ഥന ഒരുക്കുന്നു…" : "Preparing a prayer for you…"}
      </h2>
      <p className="mx-auto mt-4 max-w-64 text-sm leading-7 text-muted-foreground">
        {ml ? "ഒരു ദീർഘശ്വാസം എടുക്കുക." : "Take a slow breath while you wait."}
      </p>
    </div>
  );
}

export function RestingReflection({ language }: { language: Language }) {
  const ml = language === "ml";
  return (
    <div className="reflection-intro">
      <div className="reflection-mark">
        <Flower2 className="size-10" strokeWidth={1} />
      </div>
      <p className="prayer-label mt-6">{ml ? "ഒരു നിശ്ശബ്ദ നിമിഷം" : "A moment of grace"}</p>
      <h2 className="reflection-title font-display">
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
      <p className="text-xs leading-5 text-muted-foreground">
        {ml ? "ഓരോ നിമിഷവും, ഒരു ശ്വാസം വീതം." : "One moment. One breath. One prayer."}
      </p>
    </div>
  );
}

export function SampleReflection({
  language,
  tradition,
  onClose,
}: {
  language: Language;
  tradition: Tradition;
  onClose: () => void;
}) {
  const ml = language === "ml";
  const closeLabel = ml ? "മാതൃക അടയ്ക്കുക" : "Close sample prayer";
  return (
    <div className="prayer-sheet animate-arrive">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="prayer-label">
          {ml ? "മാതൃക · വ്യക്തിഗതമല്ല" : "Sample · Not personalised"}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={closeLabel}
          title={closeLabel}
          onClick={onClose}
        >
          <X />
        </Button>
      </div>
      <h2 className="reflection-title font-display">
        {ml ? "കരുതലിനായുള്ള പ്രാർത്ഥന" : "A prayer for a weary heart"}
      </h2>
      <div className="prayer-prose my-6 space-y-5 text-base leading-7" lang={language}>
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
  );
}
