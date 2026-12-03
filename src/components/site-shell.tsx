import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { PrayerDialog, type PrayerDialogKind } from "@/components/prayer-dialog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useLanguage } from "@/lib/language";

function isPrayPath(pathname: string): boolean {
  return pathname === "/pray" || pathname === "/pray/";
}

function readWindowPathname(): string {
  if (typeof window === "undefined") return "";
  return window.location.pathname;
}

function SiteShellView({
  protectLegalLinks,
  children,
}: {
  protectLegalLinks: boolean;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const ml = language === "ml";
  const [dialog, setDialog] = useState<PrayerDialogKind>(null);
  const headerRef = useRef<HTMLElement>(null);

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
      <SiteHeader ref={headerRef} onOpenHelp={() => setDialog("help")} />
      <div id="main-content" tabIndex={-1} className="site-main flex-1 focus:outline-hidden">
        {children}
      </div>
      <SiteFooter protectLegalLinks={protectLegalLinks} />
      <PrayerDialog kind={dialog} language={language} onClose={() => setDialog(null)} />
    </div>
  );
}

// Tracks pathname reactively through TanStack Router (SSR + client-side <Link> navigation).
function RouterSiteShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return <SiteShellView protectLegalLinks={isPrayPath(pathname)}>{children}</SiteShellView>;
}

// Fallback for isolated unit tests that render <SiteShell> without a TanStack Router provider.
function StandaloneSiteShell({ children }: { children: ReactNode }) {
  const [protectLegalLinks, setProtectLegalLinks] = useState(false);

  useEffect(() => {
    const sync = () => setProtectLegalLinks(isPrayPath(readWindowPathname()));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  return <SiteShellView protectLegalLinks={protectLegalLinks}>{children}</SiteShellView>;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const router = useRouter({ warn: false });
  if (router) return <RouterSiteShell>{children}</RouterSiteShell>;
  return <StandaloneSiteShell>{children}</StandaloneSiteShell>;
}
