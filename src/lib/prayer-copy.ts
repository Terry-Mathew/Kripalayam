// Fixed interface copy for the prayer form. Nothing here is ever built from what a person typed.
import {
  BriefcaseBusiness,
  Flower2,
  Heart,
  HeartPulse,
  Leaf,
  Navigation,
  Users,
} from "lucide-react";
import type { Language } from "./prayer";

export const situations = [
  { id: "health", en: "Health", ml: "ആരോഗ്യം", icon: HeartPulse },
  { id: "grief", en: "Grief", ml: "ദുഃഖം", icon: Heart },
  { id: "peace", en: "Peace", ml: "സമാധാനം", icon: Leaf },
  { id: "family", en: "Family", ml: "കുടുംബം", icon: Users },
  { id: "work", en: "Work", ml: "ജോലി", icon: BriefcaseBusiness },
  { id: "guidance", en: "Guidance", ml: "വഴികാട്ടൽ", icon: Navigation },
  { id: "thanks", en: "Thanksgiving", ml: "നന്ദി", icon: Flower2 },
] as const;

export type SituationId = (typeof situations)[number]["id"];

export const NEED_MIN_LENGTH = 3;
export const NEED_MAX_LENGTH = 2000; // the server refuses anything longer

export type Notice =
  | "tradition"
  | "too-short"
  | "too-long"
  | "offline"
  | "human-check"
  | "human-check-failed"
  | "unavailable"
  | "paused"
  | "busy"
  | "credits";

// Calm, fixed messages. None of them repeat any prayer text.
// The Malayalam "human-check", "human-check-failed", "offline", "too-short", "too-long" and
// "paused" wording awaits native review.
export const noticeCopy: Record<Notice, Record<Language, string>> = {
  tradition: {
    en: "Please choose your preferred Bible tradition first.",
    ml: "ആദ്യം ബൈബിൾ പാരമ്പര്യം തിരഞ്ഞെടുക്കുക.",
  },
  "too-short": {
    en: "Please write a few more words so we can pray with you.",
    ml: "ഒപ്പം പ്രാർത്ഥിക്കാൻ ദയവായി കുറച്ചുകൂടി വാക്കുകൾ എഴുതുക.",
  },
  "too-long": {
    en: "That is a little long. Please shorten it to 2,000 characters or fewer.",
    ml: "എഴുത്ത് അല്പം നീണ്ടുപോയി. ദയവായി 2,000 അക്ഷരങ്ങളിൽ ഒതുക്കുക.",
  },
  offline: {
    en: "You seem to be offline. Connect to the internet and try again, or read a sample prayer.",
    ml: "ഇന്റർനെറ്റ് ബന്ധമില്ല. ബന്ധം വരുമ്പോൾ വീണ്ടും ശ്രമിക്കുക. മാതൃകാ പ്രാർത്ഥന വായിക്കാം.",
  },
  "human-check": {
    en: "Just a moment, checking you're not a robot… Please try again in a few seconds.",
    ml: "ഒരു നിമിഷം, സുരക്ഷാ പരിശോധന നടക്കുകയാണ്… കുറച്ച് നിമിഷങ്ങൾക്ക് ശേഷം വീണ്ടും ശ്രമിക്കുക.",
  },
  "human-check-failed": {
    en: "The safety check couldn't load. Check your connection or content blocker, then try again.",
    ml: "സുരക്ഷാ പരിശോധന ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല. ഇന്റർനെറ്റ് ബന്ധമോ കണ്ടന്റ് ബ്ലോക്കറോ പരിശോധിച്ച ശേഷം വീണ്ടും ശ്രമിക്കുക.",
  },
  paused: {
    en: "Prayer writing is paused for now. You can read a sample prayer in the meantime.",
    ml: "പ്രാർത്ഥന എഴുതുന്ന സേവനം ഇപ്പോൾ താൽക്കാലികമായി നിർത്തിവച്ചിരിക്കുന്നു. തൽക്കാലം മാതൃകാ പ്രാർത്ഥന വായിക്കാം.",
  },
  busy: {
    en: "Many people are praying right now. Please try again in a moment.",
    ml: "ഇപ്പോൾ ധാരാളം പേർ പ്രാർത്ഥിക്കുന്നു. ഒരു നിമിഷം കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.",
  },
  credits: {
    en: "The prayer service is paused for now. You can read a sample prayer in the meantime.",
    ml: "പ്രാർത്ഥനാ സേവനം ഇപ്പോൾ താൽക്കാലികമായി ലഭ്യമല്ല. മാതൃകാ പ്രാർത്ഥന വായിക്കാം.",
  },
  unavailable: {
    en: "We couldn’t prepare a prayer we’re confident in just now, so nothing unchecked is shown. Please try again.",
    ml: "ഇപ്പോൾ പ്രാർത്ഥന തയ്യാറാക്കാൻ കഴിഞ്ഞില്ല. പരിശോധിക്കാത്ത വാക്കുകൾ കാണിക്കുന്നതിനേക്കാൾ നല്ലത് ഇതാണ്. വീണ്ടും ശ്രമിക്കുക.",
  },
};

// Shown under every written prayer and added to its saved text file.
export const aiDisclaimer: Record<Language, string> = {
  en: "Written with AI. Read with discernment; it is not a substitute for your pastor or priest.",
  ml: "AI സഹായത്തോടെ എഴുതിയത്. വിവേകത്തോടെ വായിക്കുക. നിങ്ങളുടെ വൈദികനോ പാസ്റ്റർക്കോ പകരമല്ല.",
};

// Copy, share and save buttons under a prayer. The Malayalam wording awaits native review, except
// the owner-approved note about saved files.
export const actionCopy: Record<
  Language,
  {
    group: string;
    copy: string;
    copied: string;
    share: string;
    saveVoice: string;
    saveText: string;
    copyFailed: string;
    shareFailed: string;
    note: string;
  }
> = {
  en: {
    group: "Keep this prayer",
    copy: "Copy prayer",
    copied: "Copied ✓",
    share: "Share",
    saveVoice: "Save voice (.mp3)",
    saveText: "Save text (.txt)",
    copyFailed: "Copying didn't work. You can select the prayer and copy it, or save it.",
    shareFailed: "Sharing didn't work. You can copy or save the prayer instead.",
    note: "Saved files are yours. Kripalayam keeps no copy. Names appear in the text file, not in the voice file.",
  },
  ml: {
    group: "ഈ പ്രാർത്ഥന സൂക്ഷിക്കാൻ",
    copy: "പ്രാർത്ഥന പകർത്തുക",
    copied: "പകർത്തി ✓",
    share: "പങ്കുവയ്ക്കുക",
    saveVoice: "ശബ്ദം സേവ് ചെയ്യുക (.mp3)",
    saveText: "എഴുത്ത് സേവ് ചെയ്യുക (.txt)",
    copyFailed: "പകർത്താൻ കഴിഞ്ഞില്ല. പ്രാർത്ഥന തിരഞ്ഞെടുത്ത് പകർത്തുകയോ സേവ് ചെയ്യുകയോ ചെയ്യാം.",
    shareFailed: "പങ്കുവയ്ക്കാൻ കഴിഞ്ഞില്ല. പ്രാർത്ഥന പകർത്തുകയോ സേവ് ചെയ്യുകയോ ചെയ്യാം.",
    note: "സേവ് ചെയ്യുന്ന ഫയലുകൾ നിങ്ങളുടേതാണ്; കൃപാലയം പകർപ്പ് സൂക്ഷിക്കുന്നില്ല. പേരുകൾ എഴുത്തിൽ മാത്രമാണുള്ളത്, ശബ്ദത്തിലില്ല.",
  },
};

// Owner-approved privacy sentence, shown in the Privacy dialog and on the Privacy page.
export const savedFilesSentence: Record<Language, string> = {
  en: "If you choose Save or Share, the file goes to your phone or the app you pick. Kripalayam keeps no copy.",
  ml: "സേവ് ചെയ്യാനോ പങ്കുവയ്ക്കാനോ തിരഞ്ഞെടുത്താൽ, ആ ഫയൽ നിങ്ങളുടെ ഫോണിലേക്കോ നിങ്ങൾ തിരഞ്ഞെടുക്കുന്ന ആപ്പിലേക്കോ പോകും. കൃപാലയം ഒരു പകർപ്പും സൂക്ഷിക്കുന്നില്ല.",
};
