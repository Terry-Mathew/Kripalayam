import fs from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HomePage } from "@/components/home-sections";
import { SiteShell } from "@/components/site-shell";
import { renderWithLanguage } from "./render";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.lang = "en";
});

describe("HomePage (Vigil to Dawn)", () => {
  it("renders all four luminous scroll beats, local artwork, and safety links in English", () => {
    const { container } = renderWithLanguage(
      <SiteShell>
        <HomePage />
      </SiteShell>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Bring what feels heavy." }),
    ).toBeVisible();
    expect(screen.getByText("A quiet place to pray.")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "You do not have to find the right words." }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "Nothing you carry becomes a record." }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "Prayer beside care, never instead of it." }),
    ).toBeVisible();

    const prayLink = screen.getByRole("link", { name: "Pray for me" });
    expect(prayLink).toHaveAttribute("href", "/pray");

    const enterRoomLink = screen.getByRole("link", { name: "Enter the prayer room" });
    expect(enterRoomLink).toHaveAttribute("href", "/pray");

    const privacyLink = screen.getByRole("link", { name: "How your privacy works" });
    expect(privacyLink).toHaveAttribute("href", "/privacy");

    // Helpline note preserved word-for-word with role="note"
    const helplineNote = screen.getByRole("note");
    expect(helplineNote).toHaveTextContent("112");
    expect(helplineNote).toHaveTextContent("14416");
    expect(helplineNote).toHaveTextContent("1056");

    // Full details stay quietly tucked in a closed <details> disclosure
    const details = container.querySelector("details");
    expect(details).toBeTruthy();
    expect(details?.open).toBe(false);

    // All three bespoke local WebP paintings are wired and present in public/images/
    const imageSrcs = Array.from(container.querySelectorAll("img")).map((img) =>
      img.getAttribute("src"),
    );
    expect(imageSrcs).toEqual([
      "/images/vigil-threshold.webp",
      "/images/dawn-backwater.webp",
      "/images/jali-morning.webp",
    ]);
    for (const src of imageSrcs) {
      const fullPath = path.resolve(process.cwd(), "public", src!.replace(/^\//, ""));
      expect(fs.existsSync(fullPath)).toBe(true);
    }
  });

  it("renders natural Malayalam copy across all beats when switched to Malayalam", () => {
    renderWithLanguage(
      <SiteShell>
        <HomePage />
      </SiteShell>,
    );

    const mlButton = screen.getAllByRole("button", { name: "മലയാളം" })[0]!;
    fireEvent.click(mlButton);

    expect(document.documentElement.lang).toBe("ml");
    expect(
      screen.getByRole("heading", { level: 1, name: "ഹൃദയത്തിലെ ഭാരം ഇവിടെ ഇറക്കിവയ്ക്കാം." }),
    ).toBeVisible();
    expect(screen.getByText("പ്രാർത്ഥിക്കാനൊരു ശാന്തമായ ഇടം.")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "മനോഹരമായ വാക്കുകൾ തിരയേണ്ടതില്ല." }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "നിങ്ങളുടെ നൊമ്പരങ്ങൾ എവിടെയും രേഖയാകുന്നില്ല.",
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "ചികിത്സയ്ക്കും കരുതലിനുമൊപ്പം; ഒരിക്കലും അതിന് പകരമല്ല.",
      }),
    ).toBeVisible();
  });

  it("renders the SanctuaryArch SVG and gliding DawnFigures cleanly", () => {
    const { container } = renderWithLanguage(<HomePage />);

    const archSvg = container.querySelector('svg[viewBox="0 0 400 320"]');
    expect(archSvg).toBeTruthy();
    expect(archSvg?.getAttribute("aria-hidden")).toBe("true");

    const egrets = container.querySelectorAll(".dawn-egret");
    expect(egrets.length).toBe(5);
  });
});
