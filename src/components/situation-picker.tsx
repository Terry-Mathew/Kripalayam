import { Button } from "@/components/ui/button";
import { situations, type SituationId } from "@/lib/prayer-copy";
import type { Language } from "@/lib/prayer";

export function SituationPicker({
  language,
  selected,
  onToggle,
}: {
  language: Language;
  selected: SituationId | null;
  onToggle: (id: SituationId) => void;
}) {
  const ml = language === "ml";
  return (
    <div
      className="situation-picker"
      role="group"
      aria-label={ml ? "പ്രാർത്ഥനയുടെ വിഷയം" : "Prayer situation"}
    >
      {situations.map(({ id, en, ml: malayalam, icon: Icon }) => (
        <Button
          key={id}
          type="button"
          variant="outline"
          size="sm"
          aria-pressed={selected === id}
          className={`situation-button ${selected === id ? "situation-selected" : ""}`}
          onClick={() => onToggle(id)}
        >
          <Icon strokeWidth={1.6} />
          {ml ? malayalam : en}
        </Button>
      ))}
    </div>
  );
}
