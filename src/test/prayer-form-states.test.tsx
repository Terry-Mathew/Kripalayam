import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PrayerSanctuary } from "@/components/prayer-sanctuary";
import { Turnstile } from "@/components/turnstile";
import { preferenceKeys, type Language } from "@/lib/prayer";
import { renderWithLanguage } from "./render";

const server = vi.hoisted(() => ({ requestPrayer: vi.fn() }));

vi.mock("@/lib/prayer.functions", () => ({ requestPrayer: server.requestPrayer }));
vi.mock("@tanstack/react-start", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-start")>()),
  useServerFn: (fn: unknown) => fn,
}));

// Cloudflare's public "always passes" test site key.
const SITE_KEY = "1x00000000000000000000AA";

// Needs are invented fixtures. The two safety fixtures hold only the words the local check looks for.
const ORDINARY_NEED = "Fixture need about a quiet week.";
const UNSAFE_NEED = "Fixture: curse the fixture.";
const CRISIS_NEED = "Fixture phrase: want to die.";

// The exact copy the form shows. A change here must be a deliberate copy decision.
const copy: Record<
  Language,
  {
    pray: string;
    sample: string;
    picker: string;
    chooseTradition: string;
    humanCheck: string;
    humanCheckFailed: string;
    tooShort: string;
    tooLong: string;
    paused: string;
    offline: string;
    unavailable: string;
  }
> = {
  en: {
    pray: "Pray for me",
    sample: "Read a sample prayer",
    picker: "Preferred Bible tradition",
    chooseTradition: "Please choose your preferred Bible tradition first.",
    humanCheck: "Just a moment, checking you're not a robot… Please try again in a few seconds.",
    humanCheckFailed:
      "The safety check couldn't load. Check your connection or content blocker, then try again.",
    tooShort: "Please write a few more words so we can pray with you.",
    tooLong: "That is a little long. Please shorten it to 2,000 characters or fewer.",
    paused: "Prayer writing is paused for now. You can read a sample prayer in the meantime.",
    offline:
      "You seem to be offline. Connect to the internet and try again, or read a sample prayer.",
    unavailable:
      "We couldn’t prepare a prayer we’re confident in just now, so nothing unchecked is shown. Please try again.",
  },
  ml: {
    pray: "എനിക്കായി പ്രാർത്ഥിക്കുക",
    sample: "മാതൃകാ പ്രാർത്ഥന",
    picker: "ബൈബിൾ പാരമ്പര്യം",
    chooseTradition: "ആദ്യം ബൈബിൾ പാരമ്പര്യം തിരഞ്ഞെടുക്കുക.",
    humanCheck:
      "ഒരു നിമിഷം, സുരക്ഷാ പരിശോധന നടക്കുകയാണ്… കുറച്ച് നിമിഷങ്ങൾക്ക് ശേഷം വീണ്ടും ശ്രമിക്കുക.",
    humanCheckFailed:
      "സുരക്ഷാ പരിശോധന ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല. ഇന്റർനെറ്റ് ബന്ധമോ കണ്ടന്റ് ബ്ലോക്കറോ പരിശോധിച്ച ശേഷം വീണ്ടും ശ്രമിക്കുക.",
    tooShort: "ഒപ്പം പ്രാർത്ഥിക്കാൻ ദയവായി കുറച്ചുകൂടി വാക്കുകൾ എഴുതുക.",
    tooLong: "എഴുത്ത് അല്പം നീണ്ടുപോയി. ദയവായി 2,000 അക്ഷരങ്ങളിൽ ഒതുക്കുക.",
    paused:
      "പ്രാർത്ഥന എഴുതുന്ന സേവനം ഇപ്പോൾ താൽക്കാലികമായി നിർത്തിവച്ചിരിക്കുന്നു. തൽക്കാലം മാതൃകാ പ്രാർത്ഥന വായിക്കാം.",
    offline:
      "ഇന്റർനെറ്റ് ബന്ധമില്ല. ബന്ധം വരുമ്പോൾ വീണ്ടും ശ്രമിക്കുക. മാതൃകാ പ്രാർത്ഥന വായിക്കാം.",
    unavailable:
      "ഇപ്പോൾ പ്രാർത്ഥന തയ്യാറാക്കാൻ കഴിഞ്ഞില്ല. പരിശോധിക്കാത്ത വാക്കുകൾ കാണിക്കുന്നതിനേക്കാൾ നല്ലത് ഇതാണ്. വീണ്ടും ശ്രമിക്കുക.",
  },
};

type WidgetOptions = {
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
  "refresh-expired": string;
};

function fakeTurnstile() {
  const widget = {
    options: null as WidgetOptions | null,
    render: vi.fn((_element: HTMLElement, options: Record<string, unknown>) => {
      widget.options = options as unknown as WidgetOptions;
      return "widget-1";
    }),
    reset: vi.fn(),
    remove: vi.fn(),
  };
  window.turnstile = widget;
  return widget;
}

async function renderedOptions(widget: ReturnType<typeof fakeTurnstile>) {
  await waitFor(() => expect(widget.options).not.toBeNull());
  return widget.options!;
}

function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, "onLine", { configurable: true, get: () => value });
}

const scrollIntoView = vi.fn();

beforeEach(() => {
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", SITE_KEY);
  // jsdom has no layout, so it does not provide scrolling.
  Element.prototype.scrollIntoView = scrollIntoView;
  server.requestPrayer.mockResolvedValue({ status: "unavailable" });
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
  localStorage.clear();
  delete window.turnstile;
  document.head.querySelectorAll("script").forEach((script) => script.remove());
  Reflect.deleteProperty(window.navigator, "onLine");
});

describe("Turnstile widget", () => {
  it("clears an expired token and asks for a fresh one", async () => {
    const widget = fakeTurnstile();
    const onToken = vi.fn();
    const onStateChange = vi.fn();
    render(
      <Turnstile siteKey={SITE_KEY} onToken={onToken} onStateChange={onStateChange} resetKey={0} />,
    );
    const options = await renderedOptions(widget);

    act(() => options.callback("fixture-token"));
    expect(onToken).toHaveBeenLastCalledWith("fixture-token");
    expect(onStateChange).toHaveBeenLastCalledWith("ready");

    act(() => options["expired-callback"]());

    expect(onToken).toHaveBeenLastCalledWith(null);
    expect(widget.reset).toHaveBeenCalledTimes(1);
    expect(widget.reset).toHaveBeenCalledWith("widget-1");
    expect(onStateChange).toHaveBeenLastCalledWith("loading");
    // Cloudflare's own automatic refresh is off, so one expiry causes exactly one refresh.
    expect(options["refresh-expired"]).toBe("never");
  });

  it("reports a failed challenge without resetting it by itself", async () => {
    const widget = fakeTurnstile();
    const onToken = vi.fn();
    const onStateChange = vi.fn();
    render(
      <Turnstile siteKey={SITE_KEY} onToken={onToken} onStateChange={onStateChange} resetKey={0} />,
    );
    const options = await renderedOptions(widget);

    act(() => options["error-callback"]());

    expect(onToken).toHaveBeenLastCalledWith(null);
    expect(onStateChange).toHaveBeenLastCalledWith("error");
    expect(widget.reset).not.toHaveBeenCalled();
  });

  it("loads the script again on reset when the first download failed", async () => {
    const onStateChange = vi.fn();
    const props = { siteKey: SITE_KEY, onToken: vi.fn(), onStateChange };
    const view = render(<Turnstile {...props} resetKey={0} />);
    const first = document.head.querySelector("script")!;

    await act(async () => first.onerror?.(new Event("error")));
    expect(onStateChange).toHaveBeenLastCalledWith("error");
    first.remove();

    view.rerender(<Turnstile {...props} resetKey={1} />);
    const second = document.head.querySelector("script")!;
    expect(second).not.toBeNull();

    const widget = fakeTurnstile();
    await act(async () => second.onload?.(new Event("load")));
    expect(widget.render).toHaveBeenCalledTimes(1);
  });
});

describe("Prayer page frame", () => {
  it("renders one main area and leaves the header and footer to the site shell", () => {
    renderWithLanguage(<PrayerSanctuary />);

    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("What is on your heart?");
  });

  it.each([
    ["How this works", "Read full Privacy & Trust page", "/privacy"],
    ["Our Scripture promise", "Read Scripture Credits", "/scripture"],
  ])("opens the full page behind “%s” in a new tab", (opener, name, href) => {
    renderWithLanguage(<PrayerSanctuary />);

    fireEvent.click(screen.getByRole("button", { name: opener }));

    // A same-tab visit would erase the prayer and anything typed.
    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("says in the Privacy dialog where saved and shared files go", () => {
    renderWithLanguage(<PrayerSanctuary />);

    fireEvent.click(screen.getByRole("button", { name: "How this works" }));

    expect(screen.getByRole("dialog").textContent).toContain(
      "If you choose Save or Share, the file goes to your phone or the app you pick. Kripalayam keeps no copy.",
    );
  });

  it("saves nothing typed to device storage", async () => {
    const widget = fakeTurnstile();
    localStorage.setItem(preferenceKeys.tradition, "protestant");
    renderWithLanguage(<PrayerSanctuary />);
    const options = await renderedOptions(widget);
    act(() => options.callback("fixture-token"));
    fireEvent.change(screen.getByRole("textbox", { name: /heart/ }), {
      target: { value: ORDINARY_NEED },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /Names you mention/ }), {
      target: { value: "Fixturename" },
    });

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Pray for me" })));

    expect(Object.keys(localStorage)).toEqual([preferenceKeys.tradition]);
    expect(Object.keys(sessionStorage)).toEqual([]);
  });
});

describe.each(["en", "ml"] as const)("Prayer form states (%s)", (language) => {
  const text = copy[language];

  function openForm({ tradition = true }: { tradition?: boolean } = {}) {
    localStorage.setItem(preferenceKeys.language, language);
    if (tradition) localStorage.setItem(preferenceKeys.tradition, "protestant");
    return renderWithLanguage(<PrayerSanctuary />);
  }

  function writeNeed(need: string) {
    fireEvent.change(screen.getByRole("textbox", { name: /heart|ഹൃദയത്തിൽ/ }), {
      target: { value: need },
    });
  }

  function pressPray() {
    fireEvent.click(screen.getByRole("button", { name: text.pray }));
  }

  function picker() {
    return screen.getByRole("combobox", { name: text.picker });
  }

  describe("human check not ready", () => {
    it("asks for a moment instead of saying unavailable", async () => {
      const widget = fakeTurnstile();
      openForm();
      await renderedOptions(widget);
      writeNeed(ORDINARY_NEED);

      pressPray();

      expect(screen.getByRole("status").textContent).toBe(text.humanCheck);
      expect(screen.queryByText(text.unavailable)).toBeNull();
      expect(server.requestPrayer).not.toHaveBeenCalled();
    });

    it("does not restart a check that is still running", async () => {
      const widget = fakeTurnstile();
      openForm();
      await renderedOptions(widget);
      writeNeed(ORDINARY_NEED);

      pressPray();
      pressPray();

      expect(widget.reset).not.toHaveBeenCalled();
    });

    it("restarts a check that failed", async () => {
      const widget = fakeTurnstile();
      openForm();
      const options = await renderedOptions(widget);
      act(() => options["error-callback"]());
      writeNeed(ORDINARY_NEED);

      pressPray();

      expect(screen.getByRole("status").textContent).toBe(text.humanCheckFailed);
      expect(screen.queryByText(text.humanCheck)).toBeNull();
      expect(widget.reset).toHaveBeenCalledTimes(1);
    });

    it("stops asking for a moment when the check fails while the person waits", async () => {
      const widget = fakeTurnstile();
      openForm();
      const options = await renderedOptions(widget);
      writeNeed(ORDINARY_NEED);
      pressPray();

      act(() => options["error-callback"]());

      expect(screen.getByRole("status").textContent).toBe(text.humanCheckFailed);
    });

    it.each(["waiting", "failed"])(
      "clears a %s notice when a fresh token arrives",
      async (kind) => {
        const widget = fakeTurnstile();
        openForm();
        const options = await renderedOptions(widget);
        if (kind === "failed") act(() => options["error-callback"]());
        writeNeed(ORDINARY_NEED);
        pressPray();
        expect(screen.getByRole("status").textContent).not.toBe("");

        act(() => options.callback("fixture-token"));

        expect(screen.getByRole("status").textContent).toBe("");
      },
    );

    it("asks for a new check when the server refuses the token", async () => {
      const widget = fakeTurnstile();
      openForm();
      const options = await renderedOptions(widget);
      act(() => options.callback("fixture-token"));
      writeNeed(ORDINARY_NEED);
      server.requestPrayer.mockResolvedValue({ status: "human-check" });

      await act(async () => pressPray());

      expect(screen.getByRole("status").textContent).toBe(text.humanCheck);
      act(() => options.callback("fixture-token-2"));
      expect(screen.getByRole("status").textContent).toBe("");
    });

    it("shows the same message after a token expires", async () => {
      const widget = fakeTurnstile();
      openForm();
      const options = await renderedOptions(widget);
      act(() => options.callback("fixture-token"));
      act(() => options["expired-callback"]());
      writeNeed(ORDINARY_NEED);

      pressPray();

      expect(screen.getByRole("status").textContent).toBe(text.humanCheck);
      expect(server.requestPrayer).not.toHaveBeenCalled();
    });

    it("sends the request once the token is ready", async () => {
      const widget = fakeTurnstile();
      openForm();
      const options = await renderedOptions(widget);
      act(() => options.callback("fixture-token"));
      writeNeed(ORDINARY_NEED);

      await act(async () => pressPray());

      expect(server.requestPrayer).toHaveBeenCalledTimes(1);
      expect(server.requestPrayer.mock.calls[0]?.[0].data.turnstileToken).toBe("fixture-token");
    });

    it("still fails closed when no site key is configured", () => {
      vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
      openForm();
      writeNeed(ORDINARY_NEED);

      pressPray();

      expect(screen.getByRole("status").textContent).toBe(text.unavailable);
      expect(server.requestPrayer).not.toHaveBeenCalled();
    });
  });

  describe("notices", () => {
    async function readyForm() {
      const widget = fakeTurnstile();
      openForm();
      const options = await renderedOptions(widget);
      act(() => options.callback("fixture-token"));
      return { widget, options };
    }

    it("keeps an empty live region mounted, so a later notice is announced", () => {
      fakeTurnstile();
      openForm();

      const region = screen.getByRole("status");
      expect(region.textContent).toBe("");
      expect(region).toHaveAttribute("aria-live", "polite");
      expect(region).toHaveAttribute("aria-atomic", "true");
    });

    it("limits the need to 2000 characters in the box", () => {
      fakeTurnstile();
      openForm();

      expect(screen.getByRole("textbox", { name: /heart|ഹൃദയത്തിൽ/ })).toHaveAttribute(
        "maxlength",
        "2000",
      );
    });

    it.each([
      ["only spaces and two letters", "   ab   ", "tooShort"],
      ["more than 2000 characters", "a".repeat(2001), "tooLong"],
      // Short here, but the markers that replace names make it longer than the server accepts.
      ["too long once names become markers", `${"a ".repeat(996)}Jo Jo Jo`, "tooLong"],
    ] as const)("stops a need of %s without spending the token", async (_name, need, key) => {
      const { widget } = await readyForm();
      writeNeed(need);
      if (need.includes("Jo"))
        fireEvent.change(screen.getByRole("textbox", { name: /Names you mention|പേരുകൾ/ }), {
          target: { value: "Jo" },
        });

      pressPray();

      expect(screen.getByRole("status").textContent).toBe(text[key]);
      expect(server.requestPrayer).not.toHaveBeenCalled();
      expect(widget.reset).not.toHaveBeenCalled();
    });

    it("says prayer writing is paused when the server says so", async () => {
      await readyForm();
      writeNeed(ORDINARY_NEED);
      server.requestPrayer.mockResolvedValue({ status: "paused" });

      await act(async () => pressPray());

      expect(screen.getByRole("status").textContent).toBe(text.paused);
    });

    it("keeps other notices when a fresh token arrives", async () => {
      const { options } = await readyForm();
      writeNeed(ORDINARY_NEED);
      await act(async () => pressPray());

      act(() => options.callback("fixture-token-2"));

      expect(screen.getByRole("status").textContent).toBe(text.unavailable);
    });
  });

  describe("no Bible tradition chosen", () => {
    it("alerts beside the picker, then focuses and scrolls to it", async () => {
      fakeTurnstile();
      openForm({ tradition: false });
      writeNeed(ORDINARY_NEED);

      pressPray();

      const alert = screen.getByRole("alert");
      expect(alert.textContent).toBe(text.chooseTradition);
      expect(picker()).toHaveAttribute("aria-invalid", "true");
      expect(picker()).toHaveAccessibleDescription(text.chooseTradition);
      expect(picker().parentElement?.className).toContain("ring-destructive");
      expect(picker().parentElement?.parentElement).toContainElement(alert);
      await waitFor(() => expect(picker()).toHaveFocus());
      expect(scrollIntoView).toHaveBeenCalled();
      expect(server.requestPrayer).not.toHaveBeenCalled();
    });

    it("never chooses a tradition for the person", () => {
      fakeTurnstile();
      openForm({ tradition: false });
      writeNeed(ORDINARY_NEED);

      pressPray();

      expect(picker()).toHaveValue("");
      expect(localStorage.getItem(preferenceKeys.tradition)).toBeNull();
    });

    it("focuses the picker again on a second try", async () => {
      fakeTurnstile();
      openForm({ tradition: false });
      writeNeed(ORDINARY_NEED);
      pressPray();
      await waitFor(() => expect(picker()).toHaveFocus());
      picker().blur();

      pressPray();

      await waitFor(() => expect(picker()).toHaveFocus());
    });

    it("clears the alert once a tradition is chosen", () => {
      fakeTurnstile();
      openForm({ tradition: false });
      writeNeed(ORDINARY_NEED);
      pressPray();

      fireEvent.change(picker(), { target: { value: "catholic" } });

      expect(screen.queryByRole("alert")).toBeNull();
      expect(picker()).not.toHaveAttribute("aria-invalid");
    });

    it("gives the same alert for the sample prayer button", () => {
      fakeTurnstile();
      openForm({ tradition: false });

      fireEvent.click(screen.getByRole("button", { name: text.sample }));

      expect(screen.getByRole("alert").textContent).toBe(text.chooseTradition);
    });
  });

  describe("offline", () => {
    it("says so calmly, without calling the server or spending the token", async () => {
      const widget = fakeTurnstile();
      openForm();
      const options = await renderedOptions(widget);
      act(() => options.callback("fixture-token"));
      writeNeed(ORDINARY_NEED);
      setOnline(false);

      pressPray();

      expect(screen.getByRole("status").textContent).toBe(text.offline);
      expect(screen.queryByText(text.unavailable)).toBeNull();
      expect(server.requestPrayer).not.toHaveBeenCalled();
      expect(widget.reset).not.toHaveBeenCalled();
    });

    it("shows the offline message even when no token ever arrived", () => {
      fakeTurnstile();
      openForm();
      writeNeed(ORDINARY_NEED);
      setOnline(false);

      pressPray();

      expect(screen.getByRole("status").textContent).toBe(text.offline);
    });

    it("still runs the local unsafe check", () => {
      fakeTurnstile();
      openForm();
      writeNeed(UNSAFE_NEED);
      setOnline(false);

      pressPray();

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.queryByText(text.offline)).toBeNull();
      expect(server.requestPrayer).not.toHaveBeenCalled();
    });

    it("still shows the helpline line for danger language", () => {
      fakeTurnstile();
      openForm();
      writeNeed(CRISIS_NEED);
      setOnline(false);

      pressPray();

      const note = screen.getByRole("note");
      expect(note.textContent).toContain("112");
      expect(note.textContent).toContain("14416");
      expect(screen.getByRole("status").textContent).toBe(text.offline);
      expect(server.requestPrayer).not.toHaveBeenCalled();
    });

    it("says offline when the connection drops during the request", async () => {
      const widget = fakeTurnstile();
      openForm();
      const options = await renderedOptions(widget);
      act(() => options.callback("fixture-token"));
      writeNeed(ORDINARY_NEED);
      server.requestPrayer.mockImplementation(async () => {
        setOnline(false);
        throw new TypeError("fixture network failure");
      });

      await act(async () => pressPray());

      expect(screen.getByText(text.offline)).toBeInTheDocument();
    });
  });
});
