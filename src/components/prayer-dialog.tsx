import {
  HeartHandshake,
  Phone,
  ShieldCheck,
  BookOpen,
  AudioLines,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { helplines, type Language } from "@/lib/prayer";
import { savedFilesSentence } from "@/lib/prayer-copy";

export type PrayerDialogKind =
  "privacy" | "scripture" | "audio" | "help" | "crisis" | "unsafe" | null;

// Full pages open in a new tab: leaving this page would erase the prayer and anything typed.
const fullPages = {
  privacy: {
    href: "/privacy",
    en: "Read full Privacy & Trust page",
    // The Malayalam link wording awaits native review.
    ml: "സ്വകാര്യതയെക്കുറിച്ചുള്ള പൂർണ്ണ പേജ് വായിക്കുക",
  },
  scripture: {
    href: "/scripture",
    en: "Read Scripture Credits",
    ml: "തിരുവചന കടപ്പാടുകൾ വായിക്കുക",
  },
} as const;

export function PrayerDialog({
  kind,
  language,
  onClose,
}: {
  kind: PrayerDialogKind;
  language: Language;
  onClose: () => void;
}) {
  const ml = language === "ml";
  const help = kind === "help" || kind === "crisis";
  const fullPage = kind === "privacy" || kind === "scripture" ? fullPages[kind] : null;
  const title = help
    ? ml
      ? "നിങ്ങൾ ഒറ്റയ്ക്കല്ല"
      : "You don’t have to face this alone"
    : kind === "privacy"
      ? ml
        ? "നിങ്ങളുടെ സ്വകാര്യത"
        : "Your words deserve privacy"
      : kind === "scripture"
        ? ml
          ? "വിശ്വസനീയമായ തിരുവചനം"
          : "Scripture we can stand behind"
        : kind === "unsafe"
          ? ml
            ? "കരുതലും സുരക്ഷയും ആദ്യം"
            : "Care and safety come first"
          : ml
            ? "ശബ്ദത്തിലൂടെ പറയുന്നത് പിന്നീട്"
            : "Speaking your need is coming later";
  const description = help
    ? ml
      ? "നിങ്ങൾ അപകടത്തിലാണെങ്കിൽ, 112 വിളിക്കുക. കഴിയുമെങ്കിൽ വിശ്വസിക്കുന്ന ഒരാളെ സമീപിച്ച് ഒപ്പം നിൽക്കാൻ ആവശ്യപ്പെടുക."
      : "If you are in immediate danger, call 112. If it is safe, reach out to someone you trust and ask them to stay with you."
    : kind === "privacy"
      ? ml
        ? "അയയ്ക്കുന്നതിന് മുമ്പ്, നിങ്ങൾ നൽകിയ പേരുകൾ, ഫോൺ നമ്പറുകൾ, ഇമെയിലുകൾ, ആശുപത്രിയുടെയും സ്ഥലങ്ങളുടെയും പേരുകൾ ഈ ഉപകരണത്തിൽ വെച്ചുതന്നെ [N1] പോലുള്ള അടയാളങ്ങളാക്കി മാറ്റും. ബാക്കി വാക്കുകൾ സുരക്ഷിതമായി WaveSpeed എന്ന AI സേവനം വഴി പ്രാർത്ഥന എഴുതുന്ന ഭാഷാ മോഡലിലേക്ക് അയയ്ക്കും; പേരുകൾ നിങ്ങളുടെ സ്ക്രീനിൽ മാത്രം തിരികെ ചേർക്കും. ശ്രവിക്കുമ്പോൾ പേരുകൾ ഇല്ലാത്ത പ്രാർത്ഥനയാണ് WaveSpeed ശബ്ദസേവനത്തിലേക്ക് അയയ്ക്കുന്നത്. ചരിത്രമോ അക്കൗണ്ടോ ഇല്ല; പുതിയ പ്രാർത്ഥന തുടങ്ങുമ്പോഴോ പേജ് വിടുമ്പോഴോ എല്ലാം മായും."
        : "Before anything leaves this device, names you list, phone numbers, emails, and hospital or place names we can recognise are replaced with markers like [N1]. The rest of your words are sent securely through WaveSpeed, an AI service, to the language model that writes the prayer, and names are added back only on your screen. Listen sends the prayer without names to WaveSpeed’s voice service. There is no history and no account; everything is cleared when you start a new prayer or leave the page."
      : kind === "scripture"
        ? ml
          ? "35 ഭാഗങ്ങൾ വീതം ഇംഗ്ലീഷ് WEB, മലയാളം IRV പതിപ്പുകളിൽ നിന്ന് ശേഖരിച്ചിട്ടുണ്ട്. പ്രസാധകന്റെ വാക്കുകൾ മാറ്റിയിട്ടില്ല. ആത്മീയ അവലോകനം ബാക്കിയുണ്ട്. പി.ഒ.സി. / RSV-CE ആപ്പ് ഉപയോഗാനുമതി സ്ഥിരീകരിച്ചിട്ടില്ല; മറ്റൊരു പതിപ്പ് പകരം കാണിക്കില്ല."
          : "35 anchor passages are sourced in each of English WEB and Malayalam IRV, with publisher wording preserved and reuse terms checked. Pastoral review is still pending. POC and RSV-CE app reuse permission is not confirmed; we will not silently substitute another edition."
        : kind === "unsafe"
          ? ml
            ? "ഉപദ്രവം, ശാപം, ഉറപ്പായ രോഗശാന്തി, അല്ലെങ്കിൽ ചികിത്സയ്ക്ക് പകരമുള്ള പ്രാർത്ഥനകൾ നൽകാൻ കഴിയില്ല. ചികിത്സയെക്കുറിച്ചുള്ള തീരുമാനങ്ങൾ ആരോഗ്യപ്രവർത്തകനുമായി സംസാരിക്കുക."
            : "We cannot offer prayers for harm, curses, guaranteed cures, or replacing medical treatment. Please discuss treatment decisions with a qualified health professional. Prayer can accompany care, not replace it."
          : ml
            ? "റെക്കോർഡിംഗിൽ നിന്ന് പേരുകൾ ഉപകരണത്തിൽ വെച്ച് നീക്കാൻ കഴിയാത്തതിനാൽ ശബ്ദത്തിലൂടെ ആവശ്യം പറയുന്നത് ഇപ്പോൾ ലഭ്യമല്ല. ദയവായി ടൈപ്പ് ചെയ്യുക; പ്രാർത്ഥന തയ്യാറായ ശേഷം അത് ശ്രവിക്കാം. മൈക്രോഫോൺ പ്രവർത്തിപ്പിച്ചിട്ടില്ല."
            : "A recording can’t have names removed on your device before it is sent, so speaking your need isn’t available yet. Please type it instead; you can listen to your prayer once it’s ready. Your microphone has not been activated.";
  const Icon = help
    ? HeartHandshake
    : kind === "privacy"
      ? ShieldCheck
      : kind === "scripture"
        ? BookOpen
        : kind === "unsafe"
          ? HeartHandshake
          : AudioLines;
  return (
    <Dialog
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto rounded-lg border-border p-7 sm:p-9">
        <Icon className="mb-2 size-8 text-primary" strokeWidth={1.4} />
        <DialogHeader className="gap-3 text-left">
          <DialogTitle className="font-display text-3xl font-normal leading-snug">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm leading-7">{description}</DialogDescription>
        </DialogHeader>
        {help ? (
          <div className="mt-3 space-y-3">
            <p className="text-xs font-medium text-muted-foreground">
              {ml ? "ഇന്ത്യയിലെ സഹായം" : "Support in India"}
            </p>
            {helplines.map((line) => (
              <div key={line.id} className="rounded-md border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold">{line.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {line.id === "telemanas"
                        ? ml
                          ? "മാനസികാരോഗ്യ പിന്തുണ · 24 മണിക്കൂറും"
                          : "Mental health support · 24/7"
                        : line.id === "disha"
                          ? ml
                            ? "കേരളത്തിലെ ആരോഗ്യ സഹായം"
                            : "Kerala health support"
                          : ml
                            ? "അടിയന്തര അപകടം"
                            : "Immediate danger"}
                    </p>
                  </div>
                  <Button asChild size="sm">
                    <a href={`tel:${line.number}`}>
                      <Phone />
                      {line.number}
                    </a>
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  {line.alternate ? (
                    <a
                      className="underline underline-offset-4"
                      href={`tel:${line.alternate.replaceAll("-", "")}`}
                    >
                      {line.alternate}
                    </a>
                  ) : (
                    <span />
                  )}
                  <a
                    href={line.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline underline-offset-4"
                  >
                    {ml ? "ഔദ്യോഗിക ഉറവിടം" : "Official source"}
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              </div>
            ))}
            <p className="text-xs leading-5 text-muted-foreground">
              {ml
                ? "ഈ നമ്പറുകൾ ഫോൺ ഡയലറിൽ തുറക്കും. ഇന്ത്യയ്ക്ക് പുറത്താണെങ്കിൽ പ്രാദേശിക അടിയന്തര സേവനത്തെ വിളിക്കുക."
                : "Calls open in your phone dialler. Outside India, contact your local emergency service. Kripalayam is not an emergency service."}
            </p>
          </div>
        ) : (
          <>
            {kind === "privacy" && (
              <p className="border-t border-border pt-4 text-xs leading-6 text-muted-foreground">
                {ml
                  ? "കൃപാലയം ഈ വാക്കുകളുടെ പകർപ്പ് സൂക്ഷിക്കുന്നില്ല. WaveSpeed-ഉം മോഡൽ ദാതാവും അവരുടെ നിബന്ധനകൾ പ്രകാരം അഭ്യർത്ഥനകളുടെ രേഖ കുറച്ചുകാലം സൂക്ഷിച്ചേക്കാം; ശബ്ദം തയ്യാറായ ഉടൻ ആ അഭ്യർത്ഥന മായ്ക്കാൻ കൃപാലയം WaveSpeed-നോട് ആവശ്യപ്പെടുന്നു; എങ്കിലും പേരുകളില്ലാത്ത ശബ്ദഫയൽ 7 ദിവസം വരെ WaveSpeed-ന്റെ സെർവറിൽ ഉണ്ടായേക്കാം. അതുകൊണ്ടാണ് വ്യക്തിവിവരങ്ങൾ ആദ്യം നീക്കുന്നത്. യാന്ത്രിക തിരിച്ചറിയൽ ചിലത് വിട്ടുപോയേക്കാം, മലയാളത്തിലുള്ള പേരുകൾ മുകളിലെ പേരുകളുടെ കള്ളിയിൽ ചേർക്കുക. പ്രാർത്ഥനയ്ക്ക് താഴെ “അയച്ചത്” എന്നതിൽ കൃത്യമായി എന്താണ് അയച്ചതെന്ന് കാണാം."
                  : "Kripalayam keeps no copy of these words. WaveSpeed and the model provider may keep records of requests for a limited time under their own terms, Kripalayam asks WaveSpeed to delete each voice request as soon as the audio is made, though WaveSpeed may keep the name-free audio file for up to 7 days. That is why personal details are removed first. Automatic detection can miss things, so add names, especially Malayalam names, to the names box. Under each prayer, “What was shared” shows exactly what was sent."}{" "}
                {savedFilesSentence[language]}
              </p>
            )}
            <Button className="mt-3" onClick={onClose}>
              {ml ? "മനസ്സിലായി" : "I understand"}
            </Button>
            {fullPage && (
              <a
                href={fullPage.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 text-xs text-primary underline underline-offset-4"
              >
                {ml ? fullPage.ml : fullPage.en}
                <ExternalLink className="size-3" />
              </a>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
