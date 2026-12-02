import { HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/language-toggle";
import { MobileMenu } from "@/components/mobile-menu";
import { useLanguage } from "@/lib/language";

function isPrayLocation(): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  return path === "/pray" || path === "/pray/";
}

export function SiteHeader({
  onOpenHelp,
  protectLegalLinks,
  overVigil = false,
}: {
  onOpenHelp: () => void;
  protectLegalLinks?: boolean;
  overVigil?: boolean;
}) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const onPray = protectLegalLinks ?? isPrayLocation();
  const legalProps = onPray ? { target: "_blank" as const, rel: "noopener noreferrer" } : {};

  return (
    <header className={`app-header sticky top-0 z-40${overVigil ? " app-header--vigil" : ""}`}>
      <div className="page-width site-header-bar min-h-16 sm:min-h-[72px]">
        <a
          href="/"
          className="brand-lockup site-header-brand"
          aria-label={
            ml
              ? "Kripalayam — പ്രാർത്ഥനയ്ക്കൊരു ശാന്തമായ ഇടം"
              : "Kripalayam — A quiet place for prayer"
          }
        >
          <span className="brand-symbol" aria-hidden="true">
            <svg
              viewBox="0 0 24 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 24.5V12.5a8 8 0 0 1 16 0v12" />
              <path d="M7.5 24.5V13a4.5 4.5 0 0 1 9 0v11.5" strokeOpacity="0.55" />
              <path d="M2.5 24.5h19" />
              <path d="M9.8 20.5c0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.2H9.8Z" stroke="var(--gold)" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="site-brand-name block font-display text-xl font-normal leading-tight text-foreground sm:text-[22px]">
              Kripalayam
            </span>
            <span className="site-brand-sub mt-1 block text-xs leading-snug text-muted-foreground">
              {ml ? "പ്രാർത്ഥനയ്ക്കൊരു ശാന്തമായ ഇടം" : "A quiet place for prayer"}
            </span>
          </span>
        </a>

        <nav aria-label={ml ? "പ്രധാന നാവിഗേഷൻ" : "Primary navigation"} className="site-header-nav">
          <a href="/" className="site-nav-link">
            {ml ? "പൂമുഖം" : "Home"}
          </a>
          <a href="/pray" className="site-nav-link">
            {ml ? "പ്രാർത്ഥന" : "Pray"}
          </a>
          <a href="/privacy" {...legalProps} className="site-nav-link">
            {ml ? "സ്വകാര്യതയും വിശ്വാസവും" : "Privacy & Trust"}
          </a>
        </nav>

        <div className="site-header-actions">
          <LanguageToggle ariaLabel={ml ? "സൈറ്റ് ഭാഷ" : "Site language"} />
          <Button
            type="button"
            variant="ghost"
            onClick={onOpenHelp}
            className="site-help-btn h-9 px-3 text-xs font-medium text-ink-soft shadow-none hover:bg-secondary hover:text-foreground sm:text-[13px]"
          >
            <HeartHandshake className="size-4 text-gold-ink" strokeWidth={1.6} />
            <span>{ml ? "സഹായ നമ്പറുകൾ" : "Support & Helplines"}</span>
          </Button>
        </div>

        <div className="site-header-menu">
          <MobileMenu onOpenHelp={onOpenHelp} protectLegalLinks={onPray} />
        </div>
      </div>
    </header>
  );
}
