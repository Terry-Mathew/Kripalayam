import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement } from "react";
import { LanguageProvider } from "@/components/language-context";
import type { Language } from "@/lib/prayer";

export function renderWithLanguage(
  ui: ReactElement,
  options?: { language?: Language } & Omit<RenderOptions, "wrapper">,
) {
  const { language = "en", ...rest } = options ?? {};
  return render(<LanguageProvider initialLanguage={language}>{ui}</LanguageProvider>, rest);
}
