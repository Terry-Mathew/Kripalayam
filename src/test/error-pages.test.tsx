import { existsSync } from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NotFoundPage, RootErrorPage, RouteErrorPage } from "@/components/sanctuary-error";
import { SiteShell } from "@/components/site-shell";
import { renderWithLanguage } from "./render";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.lang = "en";
});

describe("Sanctuary 404 and Error pages", () => {
  it("renders bilingual NotFoundPage inside SiteShell with return and pray links", () => {
    renderWithLanguage(
      <SiteShell>
        <NotFoundPage />
      </SiteShell>,
      { language: "en" },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "This page could not be found." }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Pray now" })).toHaveAttribute("href", "/pray");
    expect(screen.getByRole("link", { name: "Return home" })).toHaveAttribute("href", "/");

    fireEvent.click(screen.getAllByRole("button", { name: "മലയാളം" })[0]!);
    expect(
      screen.getByRole("heading", { level: 1, name: "ഈ പേജ് കണ്ടെത്താനായില്ല." }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "ഇപ്പോൾ പ്രാർത്ഥിക്കുക" })).toHaveAttribute(
      "href",
      "/pray",
    );
  });

  it("renders RouteErrorPage inside SiteShell, triggers reset, and never renders error details", () => {
    const reset = vi.fn();
    renderWithLanguage(
      <SiteShell>
        <RouteErrorPage reset={reset} />
      </SiteShell>,
      { language: "en" },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "This page did not load." }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole("button", { name: "മലയാളം" })[0]!);
    expect(screen.getByRole("heading", { level: 1, name: "ഈ പേജ് തുറക്കാനായില്ല." })).toBeVisible();
  });

  it("renders standalone RootErrorPage without SiteShell, with helplines, language toggle, and no leaked error message", () => {
    const secretError = new Error("PRIVATE_NEED_SHOULD_NEVER_APPEAR");
    const reset = vi.fn();
    const { container } = render(<RootErrorPage error={secretError} reset={reset} />);

    expect(container.textContent).not.toContain("PRIVATE_NEED_SHOULD_NEVER_APPEAR");
    expect(
      screen.getByRole("heading", { level: 1, name: "This page did not load." }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: /112/ })).toHaveAttribute("href", "tel:112");
    expect(screen.getByRole("link", { name: /14416/ })).toHaveAttribute("href", "tel:14416");
    expect(screen.getByRole("link", { name: /1056/ })).toHaveAttribute("href", "tel:1056");

    fireEvent.click(screen.getByRole("button", { name: "മലയാളം" }));
    expect(screen.getByRole("heading", { level: 1, name: "ഈ പേജ് തുറക്കാനായില്ല." })).toBeVisible();
  });

  it("ships OG preview image and browser/Apple touch icons in public/", () => {
    for (const asset of [
      "public/images/og-kripalayam.jpg",
      "public/icon.svg",
      "public/favicon-32.png",
      "public/apple-touch-icon.png",
    ]) {
      expect(existsSync(path.resolve(process.cwd(), asset)), asset).toBe(true);
    }
  });
});
