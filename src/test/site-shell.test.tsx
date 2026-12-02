import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SiteShell } from "@/components/site-shell";
import { renderWithLanguage } from "./render";

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|css|js|mjs|json)$/.test(entry)) {
      results.push(full);
    }
  }
  return results;
}

describe("Shared SiteShell", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    window.history.pushState({}, "", "/");
  });

  it("renders header, skip link, brand sub-label, navigation, and footer in English without a router", () => {
    renderWithLanguage(
      <SiteShell>
        <main>
          <h1>Sample child heading</h1>
        </main>
      </SiteShell>,
      { language: "en" },
    );

    expect(document.documentElement.lang).toBe("en");
    const skip = screen.getByRole("link", { name: "Skip to main content" });
    expect(skip).toHaveAttribute("href", "#main-content");

    expect(screen.getByText("A quiet place for prayer")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Written with AI assistance; never a substitute for your pastor, priest, doctor, or counsellor.",
      ),
    ).toBeInTheDocument();

    const primaryNav = screen.getByRole("navigation", { name: "Primary navigation" });
    expect(within(primaryNav).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(within(primaryNav).getByRole("link", { name: "Pray" })).toHaveAttribute("href", "/pray");
    expect(within(primaryNav).getByRole("link", { name: "Privacy & Trust" })).toHaveAttribute(
      "href",
      "/privacy",
    );

    // LanguageToggle renders explicit buttons, never a select combobox.
    const siteLangGroup = screen.getByRole("group", { name: "Site language" });
    expect(siteLangGroup.querySelector("select")).toBeNull();
    expect(within(siteLangGroup).getByRole("button", { name: "English" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(siteLangGroup).getByRole("button", { name: "മലയാളം" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("renders in Malayalam and updates headings and document.documentElement.lang when switching language", () => {
    renderWithLanguage(
      <SiteShell>
        <main>
          <p>Body</p>
        </main>
      </SiteShell>,
      { language: "ml" },
    );

    expect(document.documentElement.lang).toBe("ml");
    expect(screen.getByText("പ്രാർത്ഥനയ്ക്കൊരു ശാന്തമായ ഇടം")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "സഹായ നമ്പറുകൾ" })).toBeInTheDocument();

    const mlLangGroup = screen.getByRole("group", { name: "സൈറ്റ് ഭാഷ" });
    fireEvent.click(within(mlLangGroup).getByRole("button", { name: "English" }));

    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByText("A quiet place for prayer")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Support & Helplines" })).toBeInTheDocument();
  });

  it("opens the Support & Helplines dialog when the header button is clicked", () => {
    renderWithLanguage(
      <SiteShell>
        <main>Content</main>
      </SiteShell>,
      { language: "en" },
    );

    fireEvent.click(screen.getByRole("button", { name: "Support & Helplines" }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("You don’t have to face this alone")).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: /14416/ })).toHaveAttribute(
      "href",
      "tel:14416",
    );
    expect(within(dialog).getByRole("link", { name: /112/ })).toHaveAttribute("href", "tel:112");
    expect(within(dialog).getByRole("link", { name: /1056/ })).toHaveAttribute("href", "tel:1056");
  });

  it("renders footer links to /privacy, /terms, /scripture and direct tel: links for 112, 14416, and 1056", () => {
    renderWithLanguage(
      <SiteShell>
        <main>Content</main>
      </SiteShell>,
      { language: "en" },
    );

    const footer = screen.getByRole("contentinfo");
    const footerNav = within(footer).getByRole("navigation", { name: "Footer navigation" });

    expect(within(footerNav).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(within(footerNav).getByRole("link", { name: "Pray" })).toHaveAttribute("href", "/pray");
    expect(within(footerNav).getByRole("link", { name: "Privacy & Trust" })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(within(footerNav).getByRole("link", { name: "Terms" })).toHaveAttribute(
      "href",
      "/terms",
    );
    expect(within(footerNav).getByRole("link", { name: "Scripture Credits" })).toHaveAttribute(
      "href",
      "/scripture",
    );

    const telHrefs = within(footer)
      .getAllByRole("link")
      .map((el) => el.getAttribute("href"))
      .filter((href): href is string => Boolean(href?.startsWith("tel:")));

    expect(telHrefs).toContain("tel:112");
    expect(telHrefs).toContain("tel:14416");
    expect(telHrefs).toContain("tel:1056");
  });

  it("opens legal links in a new tab on /pray so an active prayer is never lost, and keeps same-tab elsewhere", () => {
    renderWithLanguage(
      <SiteShell>
        <main>Home content</main>
      </SiteShell>,
      { language: "en" },
    );

    const homeFooterNav = screen.getByRole("navigation", { name: "Footer navigation" });
    expect(
      within(homeFooterNav).getByRole("link", { name: "Privacy & Trust" }),
    ).not.toHaveAttribute("target");
    cleanup();

    window.history.pushState({}, "", "/pray");
    renderWithLanguage(
      <SiteShell>
        <main>Pray content</main>
      </SiteShell>,
      { language: "en" },
    );

    const primaryNav = screen.getByRole("navigation", { name: "Primary navigation" });
    const headerPrivacy = within(primaryNav).getByRole("link", { name: "Privacy & Trust" });
    expect(headerPrivacy).toHaveAttribute("target", "_blank");
    expect(headerPrivacy).toHaveAttribute("rel", "noopener noreferrer");

    const footerNav = screen.getByRole("navigation", { name: "Footer navigation" });
    for (const label of ["Privacy & Trust", "Terms", "Scripture Credits"]) {
      const link = within(footerNav).getByRole("link", { name: label });
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("opens the accessible mobile sheet menu on narrow screens", () => {
    renderWithLanguage(
      <SiteShell>
        <main>Content</main>
      </SiteShell>,
      { language: "en" },
    );

    fireEvent.click(screen.getByRole("button", { name: "Open navigation menu" }));

    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" });
    expect(within(mobileNav).getByRole("link", { name: "Pray" })).toHaveAttribute("href", "/pray");
    expect(within(mobileNav).getByRole("link", { name: "Scripture Credits" })).toHaveAttribute(
      "href",
      "/scripture",
    );
  });

  it("ensures no file in src/ references the legacy proxy path", () => {
    const srcDir = join(process.cwd(), "src");
    const bannedPrefix = ["", "__l5e", ""].join("/");
    const files = collectSourceFiles(srcDir);
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      // Skip this assertion line itself while checking every source and test file.
      const content = readFileSync(file, "utf8");
      expect(content, `Unexpected ${bannedPrefix} reference in ${file}`).not.toContain(
        bannedPrefix,
      );
    }
  });
});
