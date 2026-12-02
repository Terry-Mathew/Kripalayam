import { useEffect, useRef, useState, type ReactNode } from "react";
import { PrayerDialog, type PrayerDialogKind } from "@/components/prayer-dialog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useLanguage } from "@/lib/language";

function isPrayLocation(): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  return path === "/pray" || path === "/pray/";
}

export function SiteShell({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const [dialog, setDialog] = useState<PrayerDialogKind>(null);
  const [protectLegalLinks, setProtectLegalLinks] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sync = () => setProtectLegalLinks(isPrayLocation());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  // Measure the real rendered header height so the home portal stage, chapters, scroll-padding-top,
  // and sticky legal TOC never guess a fixed pixel height or leave a seam when Malayalam wraps.
  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof window === "undefined") return;

    const writeHeight = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty("--header-h", `${h}px`);
    };

    writeHeight();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(writeHeight);
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener("resize", writeHeight, { passive: true });
    return () => window.removeEventListener("resize", writeHeight);
  }, [language]);

  return (
    <div className="site-shell flex min-h-screen flex-col text-foreground">
      <a href="#main-content" className="skip-link">
        {ml ? "പ്രധാന ഉള്ളടക്കത്തിലേക്ക് പോകുക" : "Skip to main content"}
      </a>
      <SiteHeader
        ref={headerRef}
        onOpenHelp={() => setDialog("help")}
        protectLegalLinks={protectLegalLinks}
      />
      <div id="main-content" tabIndex={-1} className="site-main flex-1 focus:outline-hidden">
        {children}
      </div>
      <SiteFooter protectLegalLinks={protectLegalLinks} />
      <PrayerDialog kind={dialog} language={language} onClose={() => setDialog(null)} />
    </div>
  );
}
