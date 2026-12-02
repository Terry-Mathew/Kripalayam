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

describe("HomePage (Through the Door candlelit sanctuary)", () => {
  it("renders all four chapters, portal paintings, safety links, and accessible stage in English", () => {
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

    expect(screen.getByRole("link", { name: "Pray for me" })).toHaveAttribute("href", "/pray");
    expect(screen.getByRole("link", { name: "Enter the prayer room" })).toHaveAttribute(
      "href",
      "/pray",
    );
    expect(screen.getByRole("link", { name: "How your privacy works" })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(screen.getByRole("link", { name: "Read Privacy & Trust" })).toHaveAttribute(
      "href",
      "/privacy",
    );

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
      "/images/sanctuary-nave.webp",
      "/images/sanctuary-altar.webp",
    ]);
    for (const src of imageSrcs) {
      const fullPath = path.resolve(process.cwd(), "public", src!.replace(/^\//, ""));
      expect(fs.existsSync(fullPath)).toBe(true);
    }

    // The sticky visual stage is purely decorative: aria-hidden with zero focusable children
    const stage = container.querySelector(".portal-stage");
    expect(stage).toBeTruthy();
    expect(stage?.getAttribute("aria-hidden")).toBe("true");
    expect(stage?.querySelectorAll("a, button, [tabindex]").length).toBe(0);

    // Chapters are never forced invisible with inline opacity: 0
    for (const chapter of container.querySelectorAll<HTMLElement>(".chapter")) {
      expect(chapter.style.opacity).not.toBe("0");
    }
  });

  it("renders natural Malayalam copy across all chapters when switched to Malayalam", () => {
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

    const helplineNote = screen.getByRole("note");
    expect(helplineNote).toHaveTextContent("112");
    expect(helplineNote).toHaveTextContent("14416");
    expect(helplineNote).toHaveTextContent("1056");
  });
});
