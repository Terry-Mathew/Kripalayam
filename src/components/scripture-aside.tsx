import { ArrowRight, BookOpen, Check } from "lucide-react";
import { ScriptureReading } from "@/components/scripture-reading";
import { Button } from "@/components/ui/button";
import { traditionDetails, type Language, type Tradition } from "@/lib/prayer";
import { sourcedPassages } from "@/lib/scripture";

// Passage ids differ per translation. Find the same verses in the language now on screen, so a
// language change does not move the page away from the passage that belongs to the prayer.
function passageIdIn(language: Language, id: string | null) {
  const key = sourcedPassages.find((passage) => passage.id === id)?.key;
  const translation = language === "ml" ? "irv_ml" : "web_en";
  const match = sourcedPassages.find(
    (passage) => passage.key === key && passage.translation === translation,
  );
  return match?.id ?? null;
}

export function ScriptureAside({
  language,
  tradition,
  category,
  preferredId,
  onAbout,
}: {
  language: Language;
  tradition: Tradition | null;
  category: string | null;
  preferredId: string | null;
  onAbout: () => void;
}) {
  const ml = language === "ml";
  return (
    <div className="scripture-section">
      <div className="flex items-center gap-2 text-primary">
        <BookOpen className="size-4 text-gold-ink" strokeWidth={1.5} />
        <h3 className="text-sm font-medium">
          {ml ? "തിരുവചനത്തിന്റെ ആശ്വാസം" : "Grounded in Scripture"}
        </h3>
      </div>
      {/* The key restarts the passage list whenever the choices behind it change. */}
      <ScriptureReading
        key={`${language}-${tradition}-${category}-${preferredId ?? ""}`}
        language={language}
        tradition={tradition}
        category={category}
        preferredId={passageIdIn(language, preferredId)}
      />
      {tradition && (
        <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Check className="size-3 text-gold-ink" />
          {traditionDetails(language, tradition).label}
        </p>
      )}
      <Button variant="link" className="mt-2 h-auto p-0 text-xs font-normal" onClick={onAbout}>
        {ml ? "തിരുവചനത്തെക്കുറിച്ച്" : "Our Scripture promise"}
        <ArrowRight className="size-3" />
      </Button>
    </div>
  );
}
