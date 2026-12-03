import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PrayerSanctuary } from "@/components/prayer-sanctuary";
import { preferenceKeys, type Language } from "@/lib/prayer";
import { getSourcedPassages } from "@/lib/scripture";
import { renderWithLanguage } from "./render";

const server = vi.hoisted(() => ({ requestPrayer: vi.fn() }));

vi.mock("@/lib/prayer.functions", () => ({ requestPrayer: server.requestPrayer }));
vi.mock("@tanstack/react-start", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-start")>()),
  useServerFn: (fn: unknown) => fn,
}));

// Needs and prayers are invented placeholders, never real personal text.
const NEED = "Fixture need about a quiet week.";
const PRAYER = "Fixture prayer paragraph.";

const copy: Record<Language, { pray: string; switchTo: string; otherPicker: string }> = {
  en: { pray: "Pray for me", switchTo: "മലയാളം", otherPicker: "ബൈബിൾ പാരമ്പര്യം" },
  ml: {
    pray: "എനിക്കായി പ്രാർത്ഥിക്കുക",
    switchTo: "English",
    otherPicker: "Preferred Bible tradition",
  },
};

// The Listen button's label in either language: this test is about what Listen sends.
const LISTEN = /^(Listen to this prayer|പ്രാർത്ഥന ശ്രവിക്കുക)$/;

beforeEach(() => {
  // Cloudflare's public "always passes" test site key.
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
  // jsdom has no layout, so it does not provide scrolling.
  Element.prototype.scrollIntoView = vi.fn();
  window.turnstile = {
    render: (_element, options) => {
      (options["callback"] as (token: string) => void)("fixture-token");
      return "widget-1";
    },
    reset: vi.fn(),
    remove: vi.fn(),
  };
  server.requestPrayer.mockResolvedValue({
    status: "ok",
    prayer: PRAYER,
    spoken: PRAYER,
    passageId: null,
    expires: 1,
    signature: "0".repeat(64),
    supportNote: false,
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  localStorage.clear();
  delete window.turnstile;
});

describe.each(["en", "ml"] as const)("A prayer received in %s", (language) => {
  const text = copy[language];

  const otherLanguage: Language = language === "en" ? "ml" : "en";
  // Not the first passage in the list, so falling back to the start of the list would show.
  const passage = getSourcedPassages(language, "protestant", null)[1]!;
  const counterpart = getSourcedPassages(otherLanguage, "protestant", null).find(
    (item) => item.key === passage.key,
  )!;

  async function receivePrayer() {
    localStorage.setItem(preferenceKeys.language, language);
    localStorage.setItem(preferenceKeys.tradition, "protestant");
    renderWithLanguage(<PrayerSanctuary />);
    // The widget script resolves in a microtask; wait so the token has arrived.
    await act(async () => {});
    fireEvent.change(screen.getByRole("textbox", { name: /heart|ഹൃദയത്തിൽ/ }), {
      target: { value: NEED },
    });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: text.pray })));
    expect(server.requestPrayer.mock.calls[0]?.[0].data.language).toBe(language);
  }

  function switchLanguage() {
    fireEvent.click(screen.getByRole("button", { name: text.switchTo }));
    // Proof that the interface really did change language.
    expect(screen.getByRole("combobox", { name: text.otherPicker })).toBeInTheDocument();
  }

  it("still sends the signed language to Listen after the interface language changes", async () => {
    // The speech route refuses a grant whose language differs from the signed one.
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => {
      return new Response("{}", { status: 429 });
    });
    vi.stubGlobal("fetch", fetchMock);
    // Listen starts a silent sound at once, and jsdom cannot play anything.
    vi.stubGlobal(
      "Audio",
      class {
        play = () => Promise.resolve();
        pause = () => {};
      },
    );
    await receivePrayer();

    switchLanguage();
    fireEvent.click(screen.getByRole("button", { name: LISTEN }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/speech");
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)).language).toBe(language);
  });

  it("shows the same verse in the new language as the one Listen reads", async () => {
    server.requestPrayer.mockResolvedValue({
      status: "ok",
      prayer: PRAYER,
      spoken: PRAYER,
      passageId: passage.id,
      expires: 1,
      signature: "0".repeat(64),
      supportNote: false,
    });
    await receivePrayer();
    expect(screen.getByText(passage.reference)).toBeInTheDocument();

    switchLanguage();

    expect(screen.getByText(counterpart.reference)).toBeInTheDocument();
  });

  it("moves focus to the title of the prayer when it arrives", async () => {
    await receivePrayer();

    const title = screen.getByRole("heading", {
      name: language === "ml" ? "നിങ്ങൾക്കായുള്ള പ്രാർത്ഥന" : "A prayer for you",
    });
    expect(title).toHaveFocus();
    expect(title).toHaveAttribute("tabindex", "-1");
  });

  it("names the language buttons in the interface language", async () => {
    await receivePrayer();
    const name = { en: "Prayer language", ml: "പ്രാർത്ഥനാ ഭാഷ" };
    expect(screen.getByRole("group", { name: name[language] })).toBeInTheDocument();

    switchLanguage();

    expect(screen.getByRole("group", { name: name[otherLanguage] })).toBeInTheDocument();
  });

  it("keeps the prayer text marked with its own language", async () => {
    await receivePrayer();

    switchLanguage();

    expect(screen.getByText(PRAYER).closest("[lang]")).toHaveAttribute("lang", language);
  });
});
