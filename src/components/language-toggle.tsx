import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

export function LanguageToggle({
  ariaLabel,
  className,
}: {
  ariaLabel?: string;
  className?: string;
}) {
  const { language, setLanguage } = useLanguage();
  const ml = language === "ml";

  return (
    <div
      role="group"
      aria-label={ariaLabel ?? (ml ? "ഭാഷ തിരഞ്ഞെടുക്കുക" : "Choose language")}
      className={cn("site-language-toggle", className)}
    >
      <button
        type="button"
        lang="en"
        aria-pressed={!ml}
        onClick={() => setLanguage("en")}
        className={cn("site-language-btn", !ml && "site-language-btn-active")}
      >
        English
      </button>
      <button
        type="button"
        lang="ml"
        aria-pressed={ml}
        onClick={() => setLanguage("ml")}
        className={cn("site-language-btn font-malayalam", ml && "site-language-btn-active")}
      >
        മലയാളം
      </button>
    </div>
  );
}
