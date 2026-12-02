import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteShell } from "@/components/site-shell";
import { HomePage } from "@/routes/index";
import { renderWithLanguage } from "./render";

describe("Story-led Home page and SanctuaryArch", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("renders all five calm story sections, CTAs, and quiet helpline line in English", () => {
    const { container } = renderWithLanguage(<HomePage />, { language: "en" });

    expect(document.documentElement.lang).toBe("en");
    expect(
      screen.getByRole("heading", { level: 1, name: "Bring what feels heavy" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("A quiet place for faith, relationships, and life’s important moments."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { level: 2, name: "How a personal prayer works" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Faith in its place. Science in its place. Compassion in every word.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Nothing you carry becomes a record" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "You do not have to find the right words",
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Pray for me" })).toHaveAttribute("href", "/pray");
    expect(screen.getByRole("link", { name: "How your privacy works" })).toHaveAttribute(
      "href",
      "/privacy",
    );

    const sections = container.querySelectorAll("section.home-section");
    expect(sections).toHaveLength(5);

    const note = screen.getByRole("note");
    expect(within(note).getByRole("link", { name: "112" })).toHaveAttribute("href", "tel:112");
    expect(within(note).getByRole("link", { name: "14416" })).toHaveAttribute("href", "tel:14416");
    expect(within(note).getByRole("link", { name: "1056" })).toHaveAttribute("href", "tel:1056");
  });

  it("renders native Malayalam copy and updates home headings when switching languages", () => {
    renderWithLanguage(
      <SiteShell>
        <HomePage />
      </SiteShell>,
      { language: "en" },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Bring what feels heavy" }),
    ).toBeInTheDocument();

    const langGroup = screen.getByRole("group", { name: "Site language" });
    fireEvent.click(within(langGroup).getByRole("button", { name: "മലയാളം" }));

    expect(document.documentElement.lang).toBe("ml");
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "ഹൃദയത്തിലെ ഭാരം ഇവിടെ ഇറക്കിവയ്ക്കാം",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "നിങ്ങൾ പങ്കുവയ്ക്കുന്നതൊന്നും ഒരു രേഖയായി സൂക്ഷിക്കുന്നില്ല",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "എനിക്കായി പ്രാർത്ഥിക്കുക" })).toHaveAttribute(
      "href",
      "/pray",
    );
  });

  it("renders the Hairline SanctuaryArch with one antique-gold highlight at rest that moves to the hovered rib", () => {
    const { container } = renderWithLanguage(<HomePage />, { language: "en" });

    const svg = container.querySelector("svg.sanctuary-arch") as SVGSVGElement | null;
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("viewBox", "0 0 400 320");
    expect(svg).toHaveAttribute("aria-hidden", "true");

    // Zero text, gradients, filters, or blurs inside the Hairline figure.
    expect(svg!.querySelectorAll("text, linearGradient, radialGradient, filter")).toHaveLength(0);

    // At rest, only the lamp bowl inner rim carries the --hairline-hi class.
    const restHighlights = svg!.querySelectorAll(".arch-hi");
    expect(restHighlights).toHaveLength(1);
    expect(restHighlights[0]).toHaveClass("arch-rim");

    vi.spyOn(svg!, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 400,
      bottom: 320,
      width: 400,
      height: 320,
      toJSON: () => ({}),
    });

    // Hover over the stone crown of the outer arch rib in viewBox coordinates.
    fireEvent.mouseMove(svg!, { clientX: 186, clientY: 88 });
    const hoverHighlights = svg!.querySelectorAll(".arch-hi");
    expect(hoverHighlights.length).toBeGreaterThan(0);
    expect(svg!.querySelector(".arch-rim.arch-hi")).toBeNull();

    // Pointer leave restores the rest highlight to the alcove lamp bowl rim.
    fireEvent.mouseLeave(svg!);
    expect(svg!.querySelector(".arch-rim.arch-hi")).not.toBeNull();
  });
});
