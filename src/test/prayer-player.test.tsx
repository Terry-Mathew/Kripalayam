import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PrayerPlayer, type PlaybackGrant } from "@/components/prayer-player";
import type { Language } from "@/lib/prayer";

// Fixtures are invented. The spoken text is a placeholder, never a real prayer or need.
const grant: PlaybackGrant = {
  spoken: "Fixture text only.",
  passageId: null,
  expires: 0,
  signature: "0".repeat(64),
};

// The exact copy the player shows. A change here must be a deliberate copy decision.
const copy: Record<
  Language,
  { listen: string; busy: string; timeout: string; expired: string; offline: string }
> = {
  en: {
    listen: "Listen to this prayer",
    busy: "The voice service is busy right now. Please try again in a minute.",
    timeout: "The voice took too long to get ready. Please try again, or read the prayer.",
    expired: "Listening for this prayer has expired. Please start a new prayer.",
    offline: "You seem to be offline. Connect to the internet and try again, or read the prayer.",
  },
  ml: {
    listen: "പ്രാർത്ഥന ശ്രവിക്കുക",
    busy: "ശബ്ദസേവനം ഇപ്പോൾ തിരക്കിലാണ്. ഒരു മിനിറ്റിനു ശേഷം വീണ്ടും ശ്രമിക്കുക.",
    timeout:
      "ശബ്ദം തയ്യാറാകാൻ കൂടുതൽ സമയമെടുത്തു. വീണ്ടും ശ്രമിക്കുക, അല്ലെങ്കിൽ പ്രാർത്ഥന വായിക്കുക.",
    expired: "ഈ പ്രാർത്ഥനയുടെ ശ്രവണസമയം കഴിഞ്ഞു. പുതിയ പ്രാർത്ഥന ആരംഭിക്കുക.",
    offline: "ഇന്റർനെറ്റ് ബന്ധമില്ല. ബന്ധം വരുമ്പോൾ വീണ്ടും ശ്രമിക്കുക. പ്രാർത്ഥന വായിക്കാം.",
  },
};

// Mirrors the speech route: a JSON error body with the matching HTTP status.
function voiceReply(status: number) {
  return vi.fn(async () => new Response(JSON.stringify({ error: "fixture" }), { status }));
}

function renderPlayer(language: Language, playback: PlaybackGrant = grant) {
  return render(<PrayerPlayer language={language} grant={playback} />);
}

function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, "onLine", { configurable: true, get: () => value });
}

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window.navigator, "onLine");
});

describe.each(["en", "ml"] as const)("PrayerPlayer failure states (%s)", (language) => {
  const text = copy[language];

  function pressListen() {
    fireEvent.click(screen.getByRole("button", { name: text.listen }));
  }

  it("says the voice is busy when the service returns 429", async () => {
    const fetchMock = voiceReply(429);
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer(language);

    pressListen();

    expect((await screen.findByRole("status")).textContent).toBe(text.busy);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("says the voice took too long when the service returns 504", async () => {
    vi.stubGlobal("fetch", voiceReply(504));
    renderPlayer(language);

    pressListen();

    expect((await screen.findByRole("status")).textContent).toBe(text.timeout);
  });

  it("says the listening window has expired when the grant returns 403", async () => {
    vi.stubGlobal("fetch", voiceReply(403));
    renderPlayer(language);

    pressListen();

    expect((await screen.findByRole("status")).textContent).toBe(text.expired);
  });

  it("shows an offline message and makes no request when the browser is offline", async () => {
    setOnline(false);
    const fetchMock = voiceReply(200);
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer(language);

    pressListen();

    expect((await screen.findByRole("status")).textContent).toBe(text.offline);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("PrayerPlayer scripture requests", () => {
  // Stands in for the browser audio element so the prayer can reach "playing" in jsdom.
  class FakeAudio {
    duration = 0;
    currentTime = 0;
    ontimeupdate: (() => void) | null = null;
    onended: (() => void) | null = null;
    readonly src: string;
    constructor(src: string) {
      this.src = src;
    }
    play() {
      return Promise.resolve();
    }
    pause() {}
  }

  it("keeps the prayer playing when only the scripture request is busy", async () => {
    vi.stubGlobal("Audio", FakeAudio);
    Object.assign(URL, {
      createObjectURL: vi.fn(() => "blob:fixture"),
      revokeObjectURL: vi.fn(),
    });
    // The scripture reply waits until the prayer is already playing, the case that matters:
    // a late busy reply must not stop the prayer's controls from working.
    let releaseScripture: () => void = () => {};
    const scriptureReleased = new Promise<void>((resolve) => {
      releaseScripture = resolve;
    });
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const part = JSON.parse(String(init?.body)).part as string;
      if (part === "prayer") return new Response(new Blob(["fixture"]), { status: 200 });
      await scriptureReleased;
      return new Response("{}", { status: 429 });
    });
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer("en", { ...grant, passageId: "fixture-passage" });

    fireEvent.click(screen.getByRole("button", { name: copy.en.listen }));
    expect(await screen.findByRole("button", { name: "Pause" })).toBeInTheDocument();
    // Now the scripture reply arrives. Give the component time to handle it.
    releaseScripture();
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });
});
