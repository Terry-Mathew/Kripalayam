import { useEffect, useState, type ReactNode } from "react";
import { PrayerDialog, type PrayerDialogKind } from "@/components/prayer-dialog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useLanguage } from "@/lib/language";

function readPathFlags() {
  if (typeof window === "undefined") return { isHome: false, isPray: false };
  const path = window.location.pathname;
  return {
    isHome: path === "/" || path === "",
    isPray: path === "/pray" || path === "/pray/",
  };
}

export function SiteShell({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const [dialog, setDialog] = useState<PrayerDialogKind>(null);
  const [protectLegalLinks, setProtectLegalLinks] = useState(false);
  const [overVigil, setOverVigil] = useState(false);

  useEffect(() => {
    const sync = () => {
      const { isHome, isPray } = readPathFlags();
      setProtectLegalLinks(isPray);
      const vh = window.innerHeight || 800;
      setOverVigil(isHome && window.scrollY < vh * 1.15);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("popstate", sync);
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("popstate", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return (
    <div className="site-shell flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        {ml ? "പ്രധാന ഉള്ളടക്കത്തിലേക്ക് പോകുക" : "Skip to main content"}
      </a>
      <SiteHeader
        onOpenHelp={() => setDialog("help")}
        protectLegalLinks={protectLegalLinks}
        overVigil={overVigil}
      />
      <div id="main-content" tabIndex={-1} className="site-main flex-1 focus:outline-hidden">
        {children}
      </div>
      <SiteFooter protectLegalLinks={protectLegalLinks} />
      <PrayerDialog kind={dialog} language={language} onClose={() => setDialog(null)} />
    </div>
  );
}
