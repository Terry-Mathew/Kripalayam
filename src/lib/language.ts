import { createContext, useContext } from "react";
import type { Language } from "./prayer";

export type LanguageContextValue = {
  language: Language;
  setLanguage: (next: Language) => void;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used within a LanguageProvider");
  return value;
}
