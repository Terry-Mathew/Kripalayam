import type { Language } from "@/lib/prayer";

export type ErrorPageCopy = {
  eyebrow: string;
  heading: string;
  body: string;
  primaryAction: string;
  secondaryAction: string;
  helplineLabel: string;
};

export const notFoundCopy: Record<Language, ErrorPageCopy> = {
  en: {
    eyebrow: "404 · Page not found",
    heading: "This page could not be found.",
    body: "The link may have moved, or the address may be mistyped. You can return home or step straight into the prayer room.",
    primaryAction: "Pray now",
    secondaryAction: "Return home",
    helplineLabel: "Immediate human support in India:",
  },
  ml: {
    eyebrow: "404 · പേജ് കണ്ടെത്താനായില്ല",
    heading: "ഈ പേജ് കണ്ടെത്താനായില്ല.",
    body: "ഈ ലിങ്ക് മാറിയിരിക്കാം അല്ലെങ്കിൽ വിലാസത്തിൽ പിഴവുണ്ടാകാം. നിങ്ങൾക്ക് പൂമുഖത്തേക്ക് മടങ്ങുകയോ പ്രാർത്ഥനാ മുറിയിലേക്ക് കടക്കുകയോ ചെയ്യാം.",
    primaryAction: "ഇപ്പോൾ പ്രാർത്ഥിക്കുക",
    secondaryAction: "പൂമുഖത്തേക്ക് മടങ്ങുക",
    helplineLabel: "ഇന്ത്യയിലെ അടിയന്തര സഹായം:",
  },
};

export const routeErrorCopy: Record<Language, ErrorPageCopy> = {
  en: {
    eyebrow: "Temporary pause",
    heading: "This page did not load.",
    body: "Something went wrong on our end. Nothing you typed was saved. You can try again or return home.",
    primaryAction: "Try again",
    secondaryAction: "Return home",
    helplineLabel: "Immediate human support in India:",
  },
  ml: {
    eyebrow: "താൽക്കാലിക തടസ്സം",
    heading: "ഈ പേജ് തുറക്കാനായില്ല.",
    body: "ഞങ്ങളുടെ ഭാഗത്ത് ഒരു തകരാറുണ്ടായി. നിങ്ങൾ എഴുതിയതൊന്നും സൂക്ഷിച്ചിട്ടില്ല. വീണ്ടും ശ്രമിക്കുകയോ പൂമുഖത്തേക്ക് മടങ്ങുകയോ ചെയ്യാം.",
    primaryAction: "വീണ്ടും ശ്രമിക്കുക",
    secondaryAction: "പൂമുഖത്തേക്ക് മടങ്ങുക",
    helplineLabel: "ഇന്ത്യയിലെ അടിയന്തര സഹായം:",
  },
};
