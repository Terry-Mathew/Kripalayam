import { cleanup, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { ownerFactLabels } from "@/content/legal/owner-facts";
import { renderWithLanguage } from "@/test/render";
import { Route as PrivacyRoute } from "@/routes/privacy";
import { Route as ScriptureRoute } from "@/routes/scripture";
import { Route as TermsRoute } from "@/routes/terms";
import { scriptureSources } from "@/lib/scripture";
import type { Language } from "@/lib/prayer";

const PrivacyPage = PrivacyRoute.options.component as ComponentType;
const TermsPage = TermsRoute.options.component as ComponentType;
const ScripturePage = ScriptureRoute.options.component as ComponentType;

const pages = [
  { name: "Privacy", Page: PrivacyPage },
  { name: "Terms", Page: TermsPage },
  { name: "Scripture credits", Page: ScripturePage },
] as const;

function bodyText() {
  return document.body.textContent ?? "";
}

afterEach(() => {
  cleanup();
});

describe.each<Language>(["en", "ml"])("legal pages in %s", (language) => {
  it.each(pages)("$name renders one page heading", ({ Page }) => {
    renderWithLanguage(<Page />, { language });
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it.each(pages)("$name shows the draft banner without role=status", ({ Page }) => {
    renderWithLanguage(<Page />, { language });
    expect(document.querySelector(".legal-banner-draft")).not.toBeNull();
    expect(document.querySelector('[role="status"]')).toBeNull();
  });

  it.each(pages)("$name shows owner placeholders while facts are empty", ({ Page }) => {
    renderWithLanguage(<Page />, { language });
    expect(screen.getAllByText(/^\[OWNER TO CONFIRM: .+\]$/).length).toBeGreaterThan(0);
  });
});

describe("Privacy and Trust", () => {
  it("names the real services, the stored keys, and the retention limit", () => {
    renderWithLanguage(<PrivacyPage />, { language: "en" });
    const text = bodyText();
    expect(text).toContain("WaveSpeed");
    expect(text).toContain("Turnstile");
    expect(text).toContain("7 days");
    expect(text).toContain("kripalayam_language_pref");
    expect(text).toContain("kripalayam_tradition_pref");
  });

  it("notes that Malayalam names must be added to the names box", () => {
    renderWithLanguage(<PrivacyPage />, { language: "en" });
    expect(screen.getByText(/Malayalam names are not recognised automatically/)).toBeTruthy();
  });

  it.each([
    [
      "en",
      "If you choose Save or Share, the file goes to your phone or the app you pick. Kripalayam keeps no copy.",
    ],
    [
      "ml",
      "സേവ് ചെയ്യാനോ പങ്കുവയ്ക്കാനോ തിരഞ്ഞെടുത്താൽ, ആ ഫയൽ നിങ്ങളുടെ ഫോണിലേക്കോ നിങ്ങൾ തിരഞ്ഞെടുക്കുന്ന ആപ്പിലേക്കോ പോകും. കൃപാലയം ഒരു പകർപ്പും സൂക്ഷിക്കുന്നില്ല.",
    ],
  ] as const)("says where saved and shared files go (%s)", (language, sentence) => {
    renderWithLanguage(<PrivacyPage />, { language });
    expect(bodyText()).toContain(sentence);
  });

  it("does not claim DPDP compliance", () => {
    renderWithLanguage(<PrivacyPage />, { language: "en" });
    expect(screen.getByText(/does not yet claim compliance with the DPDP Act/)).toBeTruthy();
  });

  it("shows the grievance placeholder", () => {
    renderWithLanguage(<PrivacyPage />, { language: "en" });
    expect(
      screen.getByText(`[OWNER TO CONFIRM: ${ownerFactLabels.grievanceOfficerName}]`),
    ).toBeTruthy();
  });
});

describe("Terms and Conditions", () => {
  it("contains the exact care disclaimer", () => {
    renderWithLanguage(<TermsPage />, { language: "en" });
    expect(
      screen.getByText(/not medical, mental health, legal, or counselling advice/i),
    ).toBeTruthy();
  });

  it("discloses that prayers are written by AI and voiced synthetically", () => {
    renderWithLanguage(<TermsPage />, { language: "en" });
    expect(screen.getByText(/Prayers are written by an AI language model/)).toBeTruthy();
    expect(screen.getByText(/The voice is synthetic/)).toBeTruthy();
    expect(bodyText()).toContain("No priest, pastor, or church authority");
  });

  it("gives the same helpline numbers as the app", () => {
    renderWithLanguage(<TermsPage />, { language: "en" });
    expect(bodyText()).toContain("112");
    expect(bodyText()).toContain("14416");
  });

  it("marks the liability clause as a draft for lawyer review", () => {
    renderWithLanguage(<TermsPage />, { language: "en" });
    expect(screen.getByText(/Draft for lawyer review/)).toBeTruthy();
  });
});

describe("Scripture credits", () => {
  it("shows the exact World English Bible attribution", () => {
    renderWithLanguage(<ScripturePage />, { language: "en" });
    expect(screen.getByText(scriptureSources.web_en.attribution)).toBeTruthy();
  });

  it("shows the exact Malayalam IRV attribution and the CC BY-SA link", () => {
    renderWithLanguage(<ScripturePage />, { language: "en" });
    expect(screen.getByText(scriptureSources.irv_ml.attribution)).toBeTruthy();
    expect(
      document.querySelector('a[href="https://creativecommons.org/licenses/by-sa/4.0/"]'),
    ).not.toBeNull();
  });

  it("says Catholic preference shows no substitute Bible text", () => {
    renderWithLanguage(<ScripturePage />, { language: "en" });
    expect(screen.getByText(/Catholic preference shows no substitute Bible text/)).toBeTruthy();
  });

  it("shows pending pastoral review and the reviewer placeholder", () => {
    renderWithLanguage(<ScripturePage />, { language: "en" });
    // One line per edition: both show 35 of 35 passages pending.
    expect(screen.getAllByText(/35 of 35 passages pending pastoral review/)).toHaveLength(2);
    expect(
      screen.getByText(`[OWNER TO CONFIRM: ${ownerFactLabels.pastoralReviewer}]`),
    ).toBeTruthy();
  });
});

describe("Malayalam mode", () => {
  it("shows the review banner and keeps the English clauses marked lang=en", () => {
    renderWithLanguage(<TermsPage />, { language: "ml" });
    expect(screen.getByText(/awaiting native legal and language review/)).toBeTruthy();
    const clause = screen.getByText(/Not medical, mental health, legal, or counselling advice/i);
    expect(clause.closest('[lang="en"]')).not.toBeNull();
  });

  it("does not show the review banner in English mode", () => {
    renderWithLanguage(<TermsPage />, { language: "en" });
    expect(screen.queryByText(/awaiting native legal and language review/)).toBeNull();
  });
});

describe("Search visibility while owner facts are pending", () => {
  const routes = [PrivacyRoute, TermsRoute, ScriptureRoute];

  it.each(routes.map((route) => [route]))("marks a legal page noindex", (route) => {
    const head = route.options.head as unknown as () => { meta: Record<string, string>[] };
    expect(head().meta).toContainEqual({ name: "robots", content: "noindex" });
  });
});
