import { Phone } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";
import { useLanguage } from "@/lib/language";
import { helplines } from "@/lib/prayer";

function isPrayLocation(): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  return path === "/pray" || path === "/pray/";
}

const orderedHelplineIds = ["emergency", "telemanas", "disha"] as const;

export function SiteFooter({ protectLegalLinks }: { protectLegalLinks?: boolean }) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const onPray = protectLegalLinks ?? isPrayLocation();
  const legalProps = onPray ? { target: "_blank" as const, rel: "noopener noreferrer" } : {};

  const orderedLines = orderedHelplineIds
    .map((id) => helplines.find((line) => line.id === id))
    .filter((line): line is (typeof helplines)[number] => Boolean(line));

  return (
    <footer className="site-footer">
      <div className="page-width py-12 sm:py-14">
        <div className="flex flex-col justify-between gap-8 border-b border-border pb-8 lg:flex-row lg:items-start">
          <div className="max-w-md space-y-2">
            <p className="font-display text-lg font-normal text-foreground">
              Kripalayam{" "}
              <span className="font-malayalam text-base text-gold-ink" lang="ml">
                · കൃപാലയം
              </span>
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
              {ml
                ? "വിശ്വാസത്തിനും ബന്ധങ്ങൾക്കും ജീവിതത്തിലെ പ്രധാന നിമിഷങ്ങൾക്കുമായി ഒരു ശാന്തമായ ഇടം."
                : "A quiet place for faith, relationships, and life’s important moments."}
            </p>
          </div>

          <div className="flex flex-col items-start gap-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-8">
            <nav
              aria-label={ml ? "താഴത്തെ നാവിഗേഷൻ" : "Footer navigation"}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"
            >
              <a href="/" className="site-footer-link">
                {ml ? "പൂമുഖം" : "Home"}
              </a>
              <a href="/pray" className="site-footer-link">
                {ml ? "പ്രാർത്ഥന" : "Pray"}
              </a>
              <a href="/privacy" {...legalProps} className="site-footer-link">
                {ml ? "സ്വകാര്യതയും വിശ്വാസവും" : "Privacy & Trust"}
              </a>
              <a href="/terms" {...legalProps} className="site-footer-link">
                {ml ? "നിബന്ധനകൾ" : "Terms"}
              </a>
              <a href="/scripture" {...legalProps} className="site-footer-link">
                {ml ? "തിരുവചന കടപ്പാട്" : "Scripture Credits"}
              </a>
            </nav>

            <LanguageToggle ariaLabel={ml ? "ഫൂട്ടർ ഭാഷ" : "Footer language"} />
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="font-medium text-ink-soft">
              {ml ? "ഇന്ത്യയിലെ അടിയന്തര സഹായം:" : "Immediate human support in India:"}
            </span>
            {orderedLines.map((line) => {
              const label =
                line.id === "emergency"
                  ? ml
                    ? "അടിയന്തര സഹായം"
                    : "Emergency"
                  : line.id === "telemanas"
                    ? ml
                      ? "ടെലി-മനസ്"
                      : "Tele-MANAS"
                    : ml
                      ? "ദിശ കേരളം"
                      : "Kerala DISHA";
              return (
                <a
                  key={line.id}
                  href={`tel:${line.number}`}
                  className="inline-flex items-center gap-2 rounded-sm text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                >
                  <Phone className="size-3 text-gold-ink" strokeWidth={1.6} aria-hidden="true" />
                  <span>
                    {label} {line.number}
                  </span>
                </a>
              );
            })}
          </div>

          <p className="max-w-xl text-xs leading-6 text-muted-foreground lg:text-right">
            {ml
              ? "നിർമ്മിതബുദ്ധിയുടെ (AI) സഹായത്തോടെ തയ്യാറാക്കുന്നത്; നിങ്ങളുടെ വൈദികനോ പാസ്റ്റർക്കോ ഡോക്ടർക്കോ കൗൺസിലർക്കോ ഇത് ഒരിക്കലും പകരമല്ല."
              : "Written with AI assistance; never a substitute for your pastor, priest, doctor, or counsellor."}
          </p>
        </div>
      </div>
    </footer>
  );
}
