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

export type Notice = "tradition" | "offline" | "human-check" | "unavailable" | "busy" | "credits";

// Calm, fixed messages. None of them repeat any prayer text.
// The Malayalam "human-check" and "offline" wording awaits native review.
export const noticeCopy: Record<Notice, Record<Language, string>> = {
  tradition: {
    en: "Please choose your preferred Bible tradition first.",
    ml: "ആദ്യം ബൈബിൾ പാരമ്പര്യം തിരഞ്ഞെടുക്കുക.",
  },
  offline: {
    en: "You seem to be offline. Connect to the internet and try again, or read a sample prayer.",
    ml: "ഇന്റർനെറ്റ് ബന്ധമില്ല. ബന്ധം വരുമ്പോൾ വീണ്ടും ശ്രമിക്കുക. മാതൃകാ പ്രാർത്ഥന വായിക്കാം.",
  },
  "human-check": {
    en: "Just a moment, checking you're not a robot… Please try again in a few seconds.",
    ml: "ഒരു നിമിഷം, സുരക്ഷാ പരിശോധന നടക്കുകയാണ്… കുറച്ച് നിമിഷങ്ങൾക്ക് ശേഷം വീണ്ടും ശ്രമിക്കുക.",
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
