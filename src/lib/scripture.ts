import { z } from "zod";
import excerpts from "./scripture-data.json";
import type { Language, Tradition } from "./prayer";

export const scriptureCategories = [
  "health",
  "grief",
  "peace",
  "family",
  "work",
  "guidance",
  "thanks",
] as const;
const passageSchema = z.object({
  id: z.string(),
  key: z.string(),
  translation: z.enum(["web_en", "irv_ml"]),
  category: z.enum(scriptureCategories),
  reference: z.string(),
  book: z.string(),
  chapter: z.number().int().positive(),
  verseStart: z.number().int().positive(),
  verseEnd: z.number().int().positive(),
  text: z.string().min(1),
  verses: z.array(z.object({ number: z.number().int(), text: z.string().min(1) })),
  sourceUrl: z.url(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  reviewStatus: z.enum(["pending", "approved"]),
});
export const sourcedPassages = Object.freeze(z.array(passageSchema).parse(excerpts));
export type SourcedPassage = z.infer<typeof passageSchema>;

export const scriptureSources = {
  web_en: {
    name: "World English Bible",
    edition: "Classic · 2020 stable text",
    license: "Public Domain",
    attribution:
      "World English Bible, eBible.org. Public Domain. Text unchanged; layout whitespace normalized.",
    licenseUrl: "https://ebible.org/eng-web/copyright.htm",
  },
  irv_ml: {
    name: "Indian Revised Version · Malayalam",
    edition: "BCS 2025",
    license: "CC BY-SA 4.0",
    attribution:
      "© 2017, 2019 Bridge Communication Systems. Contributor: Bridge Connectivity Solutions Pvt. Ltd. Source: eBible.org. CC BY-SA 4.0. Text unchanged; layout whitespace normalized. Scripture excerpts redistributed under CC BY-SA 4.0.",
    licenseUrl: "https://ebible.org/mal/copyright.htm",
  },
} as const;

// No substitute edition is authorized for Catholic preferences.
export function getSourcedPassages(
  language: Language,
  tradition: Tradition | null,
  category: string | null,
): readonly SourcedPassage[] {
  if (tradition !== "protestant") return [];
  const translation = language === "ml" ? "irv_ml" : "web_en";
  return sourcedPassages.filter(
    (passage) => passage.translation === translation && passage.category === (category ?? "peace"),
  );
}

// Publisher/source verification and pastoral approval are different facts.
export function getApprovedPassages(
  language: Language,
  tradition: Tradition | null,
  category: string | null,
) {
  return getSourcedPassages(language, tradition, category).filter(
    (passage) => passage.reviewStatus === "approved",
  );
}
