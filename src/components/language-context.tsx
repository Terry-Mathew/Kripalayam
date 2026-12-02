import { useCallback, useEffect, useState, type ReactNode } from "react";
import { LanguageContext } from "@/lib/language";
import type { Language } from "@/lib/prayer";
import { readLanguage, saveLanguage } from "@/lib/preferences";

// Owner decision (2026-12-03): English is the default language, with a prominent Malayalam switch.
export function LanguageProvider({
  children,
  initialLanguage = "en",
}: {
  children: ReactNode;
  initialLanguage?: Language;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  useEffect(() => {
    const sync = () => {
      const saved = readLanguage();
      if (saved) setLanguageState(saved);
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    saveLanguage(next);
  }, []);

  return <LanguageContext value={{ language, setLanguage }}>{children}</LanguageContext>;
}
