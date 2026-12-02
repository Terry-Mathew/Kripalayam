import { parseTradition, preferenceKeys, type Language, type Tradition } from "./prayer";

// Device storage holds only language and Bible tradition preferences (AGENTS.md hard rule).
// Never store needs, prayers, or personal text here.
export function readLanguage(): Language | null {
  try {
    const stored = window.localStorage.getItem(preferenceKeys.language);
    return stored === "en" || stored === "ml" ? stored : null;
  } catch {
    return null;
  }
}

export function saveLanguage(language: Language): void {
  try {
    window.localStorage.setItem(preferenceKeys.language, language);
  } catch {
    // Ignore storage errors in private browsing or locked environments.
  }
}

export function readTradition(): Tradition | null {
  try {
    return parseTradition(window.localStorage.getItem(preferenceKeys.tradition));
  } catch {
    return null;
  }
}

export function saveTradition(tradition: Tradition | null): void {
  try {
    if (tradition) window.localStorage.setItem(preferenceKeys.tradition, tradition);
    else window.localStorage.removeItem(preferenceKeys.tradition);
  } catch {
    // Ignore storage errors in private browsing or locked environments.
  }
}
