import { useEffect, useState, type ReactNode } from "react";
import { PrayerDialog, type PrayerDialogKind } from "@/components/prayer-dialog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useLanguage } from "@/lib/language";

function readPrayLocation(): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  return path === "/pray" || path === "/pray/";
}

export function SiteShell({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const [dialog, setDialog] = useState<PrayerDialogKind>(null);
  const [, setLocationTick] = useState(0);

  useEffect(() => {
    const onNavigate = () => setLocationTick((n) => n + 1);
    window.addEventListener("popstate", onNavigate);
    return () => window.removeEventListener("popstate", onNavigate);
  }, []);

  const protectLegalLinks = readPrayLocation();

  return (
    <div className="site-shell flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        {ml ? "പ്രധാന ഉള്ളടക്കത്തിലേക്ക് പോകുക" : "Skip to main content"}
      </a>
      <SiteHeader onOpenHelp={() => setDialog("help")} protectLegalLinks={protectLegalLinks} />
      <div id="main-content" tabIndex={-1} className="site-main flex-1 focus:outline-hidden">
        {children}
      </div>
      <SiteFooter protectLegalLinks={protectLegalLinks} />
      <PrayerDialog kind={dialog} language={language} onClose={() => setDialog(null)} />
    </div>
  );
}
