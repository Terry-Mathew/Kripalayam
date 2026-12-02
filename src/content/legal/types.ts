import type { OwnerFactKey } from "./owner-facts";

// Plain text stays a string. The other forms render a link, bold text, code, or an owner placeholder.
export type Inline =
  | string
  | { href: string; label: string }
  | { strong: string }
  | { code: string }
  | { owner: OwnerFactKey };

export type Block =
  | { type: "p"; content: readonly Inline[] }
  | { type: "ul"; items: readonly (readonly Inline[])[] }
  | { type: "callout"; tone: "care" | "draft"; content: readonly Inline[] }
  | {
      type: "table";
      caption: string;
      headers: readonly string[];
      rows: readonly (readonly (readonly Inline[])[])[];
    };

export type LegalCardContent = {
  id: string;
  titleEn: string;
  titleMl: string;
  bodyEn: string;
  bodyMl: string;
};

export type LegalSectionContent = {
  id: string;
  titleEn: string;
  titleMl: string;
  // Plain-language Malayalam summary. Shown only in Malayalam mode. It awaits native review.
  summaryMl: string;
  // English clauses. These are the authoritative text in both languages.
  blocks: readonly Block[];
};

export type LegalPageContent = {
  titleEn: string;
  titleMl: string;
  introEn: string;
  introMl: string;
  // false until a Malayalam legal and language reviewer approves the full Malayalam text.
  mlReviewed: boolean;
  cards: readonly LegalCardContent[];
  sections: readonly LegalSectionContent[];
};
