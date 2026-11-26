import type { Language, Tradition } from "./prayer";
import { PLACEHOLDER_PATTERN } from "./redact";

// English follows the specification (120–180 words). Malayalam joins words
// through suffixes, so the same length of prayer has fewer space-separated words.
export const wordRange = { en: { min: 120, max: 180 }, ml: { min: 60, max: 160 } } as const;
export type PrayerIssue =
  | "length"
  | "citation"
  | "quotation"
  | "promise"
  | "placeholder"
  | "address"
  | "amen"
  | "tradition";

export function countWords(text: string) {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

const CITATION =
  /\b\d{1,3}\s*:\s*\d{1,3}\b|\b(?:verse|chapter|psalm \d|gospel of|book of|it is written|scripture says|bible says)\b|വാക്യം|അദ്ധ്യായം|എഴുതിയിരിക്കുന്നു|തിരുവചനം പറയുന്നു|ബൈബിൾ പറയുന്നു/i;
const PROMISE =
  /\b(?:will (?:surely |definitely |certainly |be )?(?:be )?(?:heal|cure)(?:ed)?|guarantee\w*|promise\w* (?:you|that|healing|a cure|recovery)|will (?:surely |definitely )?recover|(?:become|be made) rich|wealth will|win the lottery|financial windfall)\b|ഉറപ്പായും (?:സുഖ|രോഗശാന്തി|സൗഖ്യ)|ഉറപ്പ് നൽകുന്നു|തീർച്ചയായും സുഖപ്പെടും|ലോട്ടറി|സമ്പന്നരാകും/i;
const ADDRESS = {
  en: /\b(?:Lord|Father|God|Jesus|Holy Spirit)\b/,
  ml: /കർത്താവേ|പിതാവേ|ദൈവമേ|ഈശോ|യേശു|പരിശുദ്ധാത്മാവേ/,
} as const;
const AMEN = { en: /\bAmen\.?\s*$/i, ml: /ആമേൻ\.?\s*$/ } as const;

function ngrams(text: string, size: number) {
  const words = text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const grams = new Set<string>();
  for (let index = 0; index + size <= words.length; index += 1)
    grams.add(words.slice(index, index + size).join(" "));
  return grams;
}

export function validatePrayer(
  prayer: string,
  options: {
    language: Language;
    tradition: Tradition;
    placeholders: readonly string[];
    passages: readonly string[];
  },
): PrayerIssue[] {
  const issues: PrayerIssue[] = [];
  const { language, tradition } = options;
  const words = countWords(prayer);
  if (words < wordRange[language].min || words > wordRange[language].max) issues.push("length");
  if (CITATION.test(prayer)) issues.push("citation");
  const prayerGrams = ngrams(prayer, 6);
  if (
    /[“”"]/.test(prayer) ||
    options.passages.some((text) => [...ngrams(text, 6)].some((gram) => prayerGrams.has(gram)))
  )
    issues.push("quotation");
  if (PROMISE.test(prayer)) issues.push("promise");
  const allowed = new Set(options.placeholders);
  if (
    [...prayer.matchAll(PLACEHOLDER_PATTERN)].some(
      (match) => !allowed.has(match[0].slice(1, -1)),
    ) ||
    /\[(?![NP]\d+\])[^\]]*\]/.test(prayer)
  )
    issues.push("placeholder");
  if (!ADDRESS[language].test(prayer)) issues.push("address");
  if (!AMEN[language].test(prayer)) issues.push("amen");
  if (language === "ml" && (tradition === "catholic" ? /യേശു/ : /ഈശോ/).test(prayer))
    issues.push("tradition");
  return issues;
}

// Emotion and pacing directions for the voice. They shape delivery, are never
// read aloud, and never appear in the prayer shown on screen.
export const voiceTags = [
  "softly",
  "gently",
  "warmly",
  "calmly",
  "reverently",
  "hopeful",
  "compassionate",
  "short pause",
  "long pause",
] as const;
export const MAX_VOICE_TAGS = 8;
const TAG_PATTERN = /\[([^\]]*)\]/g;
const allowedTags = new Set<string>(voiceTags);

export function stripVoiceTags(text: string) {
  return text
    .replace(TAG_PATTERN, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .trim();
}

// The spoken version never carries names, so its only brackets are voice tags.
export function validateSpoken(spoken: string, prayer: string) {
  const tags = [...spoken.matchAll(TAG_PATTERN)].map((match) => match[1] ?? "");
  if (
    tags.some((tag) => !allowedTags.has(tag)) ||
    tags.length > MAX_VOICE_TAGS ||
    spoken.length > 3000
  )
    return false;
  if (/[[\]]/.test(stripVoiceTags(spoken))) return false;
  const ratio = countWords(stripVoiceTags(spoken)) / Math.max(1, countWords(prayer));
  return ratio > 0.8 && ratio < 1.3;
}

// Gentle default direction when the spoken version arrives without tags.
export function addVoiceDirection(spoken: string) {
  if (/\[[^\]]*\]/.test(spoken)) return spoken;
  return `[calmly] ${spoken
    .trim()
    .split(/\n\s*\n/)
    .join("\n\n[short pause] ")}`;
}

export function sameWords(a: string, b: string) {
  return stripVoiceTags(a).replace(/\s+/g, " ") === b.trim().replace(/\s+/g, " ");
}
