import type { RefObject } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language";
import type { Tradition } from "@/lib/prayer";
import { noticeCopy } from "@/lib/prayer-copy";

export function PrayerPreferences({
  tradition,
  onTraditionChange,
  needsTradition,
  selectRef,
}: {
  tradition: Tradition | null;
  onTraditionChange: (next: string) => void;
  needsTradition: boolean;
  selectRef: RefObject<HTMLSelectElement | null>;
}) {
  const { language, setLanguage } = useLanguage();
  const ml = language === "ml";
  return (
    <div className="preferences-row">
      <div className="tradition-field">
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
          className={`tradition-select ${needsTradition ? "tradition-select-required ring-4 ring-destructive/60" : ""}`}
        >
          <BookOpen className="size-4 shrink-0 text-gold-ink" />
          <select
            ref={selectRef}
            aria-label={ml ? "ബൈബിൾ പാരമ്പര്യം" : "Preferred Bible tradition"}
            aria-invalid={needsTradition || undefined}
            aria-describedby={needsTradition ? "tradition-required" : undefined}
            value={tradition ?? ""}
            onChange={(event) => onTraditionChange(event.target.value)}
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
          <ChevronDown className="pointer-events-none size-4 shrink-0 text-muted-foreground" />
        </div>
      </div>
      <div
        className="language-control"
        role="group"
        aria-label={ml ? "പ്രാർത്ഥനാ ഭാഷ" : "Prayer language"}
      >
        <Button
          variant="ghost"
          aria-pressed={!ml}
          onClick={() => setLanguage("en")}
          className={!ml ? "language-active" : ""}
        >
          English
        </Button>
        <Button
          variant="ghost"
          lang="ml"
          aria-pressed={ml}
          onClick={() => setLanguage("ml")}
          className={ml ? "language-active font-malayalam" : "font-malayalam"}
        >
          മലയാളം
        </Button>
      </div>
    </div>
  );
}
