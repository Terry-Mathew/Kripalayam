// Runs on the device before anything is sent. Names and places become
// placeholders that only this page can restore; contact details are dropped.
export type ProtectedNeed = {
  text: string;
  placeholders: Record<string, string>;
  contactsRemoved: number;
};

const CONTACT_PATTERNS = [
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, // email
  /\bhttps?:\/\/\S+|\bwww\.\S+/gi, // link
  /\+?\d[\d\s().-]{6,}\d/g, // phone or ID-like number
  /@[A-Za-z0-9_]{3,}/g, // social handle
];
const RELATIONS =
  "son|daughter|wife|husband|mother|mom|mum|amma|father|dad|appa|brother|sister|friend|grandmother|grandma|grandfather|grandpa|grandson|granddaughter|uncle|aunt|aunty|auntie|cousin|niece|nephew|baby|child|boy|girl|boss|colleague|neighbour|neighbor|fiancé|fiance|fiancee|partner|teacher|student|pastor|priest";
const NAME = "[A-Z][a-z'’-]+(?:\\s+[A-Z][a-z'’-]+)?";
const NOT_NAMES = new Set([
  "I",
  "Is",
  "Has",
  "Was",
  "He",
  "She",
  "They",
  "We",
  "Who",
  "In",
  "At",
  "And",
  "But",
  "The",
  "Lord",
  "God",
  "Jesus",
  "Please",
  "Today",
  "Now",
]);
const NAME_PATTERNS = [
  new RegExp(
    `\\b(?:[Mm]y|[Oo]ur)\\s+(?:little\\s+|elder\\s+|younger\\s+|baby\\s+|best\\s+)?(?:${RELATIONS})\\s*,?\\s+(${NAME})`,
    "g",
  ),
  new RegExp(`\\b(?:[Nn]amed|[Cc]alled)\\s+(${NAME})`, "g"),
  new RegExp(
    `\\b(?:Mr|Mrs|Ms|Miss|Dr|Fr|Sr|Rev|Pastor|Chechi|Chettan|Ikka|Ammachi|Appachan)\\.?\\s+(${NAME})`,
    "g",
  ),
  new RegExp(`\\b(?:I am|I'm|[Mm]y name is)\\s+(${NAME})\\b`, "g"),
];
const PLACE_PATTERN =
  /\b((?:[A-Z][\w'’.&-]*\s+){1,4})(Hospital|Medical College|Medical Centre|Medical Center|Clinic|Hospice|Nursing Home|School|College|University|Church|Parish|Company|Ltd)\b/g;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function isLatin(value: string) {
  return /^[\p{Script=Latin}\s'’.-]+$/u.test(value);
}

export function protectNeed(input: string, listedNames: readonly string[] = []): ProtectedNeed {
  let text = input.normalize("NFC");
  let contactsRemoved = 0;
  for (const pattern of CONTACT_PATTERNS)
    text = text.replace(pattern, () => {
      contactsRemoved += 1;
      return "[contact removed]";
    });

  const names = new Set(listedNames.map((name) => name.trim()).filter((name) => name.length > 1));
  for (const pattern of NAME_PATTERNS)
    for (const match of text.matchAll(pattern)) {
      const name = match[1]?.trim();
      if (!name) continue;
      const first = name.split(/\s+/)[0] ?? "";
      if (!NOT_NAMES.has(first))
        names.add(NOT_NAMES.has(name.split(/\s+/)[1] ?? "") ? first : name);
    }

  const placeholders: Record<string, string> = {};
  text = text.replace(PLACE_PATTERN, (match) => {
    const id = `P${Object.keys(placeholders).filter((key) => key.startsWith("P")).length + 1}`;
    placeholders[id] = match.trim();
    return `[${id}]`;
  });
  let count = 0;
  for (const name of [...names].sort((a, b) => b.length - a.length)) {
    const pattern = isLatin(name)
      ? new RegExp(`\\b${escapeRegExp(name)}\\b`, "giu")
      : new RegExp(escapeRegExp(name), "gu");
    if (!pattern.test(text)) continue;
    count += 1;
    const id = `N${count}`;
    placeholders[id] = name;
    text = text.replace(pattern, `[${id}]`);
  }
  return { text, placeholders, contactsRemoved };
}

export const PLACEHOLDER_PATTERN = /\[(N|P)\d+\]/g;
export function placeholderIds(text: string) {
  return [
    ...new Set([...text.matchAll(PLACEHOLDER_PATTERN)].map((match) => match[0].slice(1, -1))),
  ];
}

// Names return only on the person's own screen.
export function restorePlaceholders(text: string, placeholders: Record<string, string>) {
  return text.replace(PLACEHOLDER_PATTERN, (token) => placeholders[token.slice(1, -1)] ?? token);
}
