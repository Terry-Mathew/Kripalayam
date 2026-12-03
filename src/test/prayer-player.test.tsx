import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PrayerPlayer } from "@/components/prayer-player";
import { usePrayerAudio, type PlaybackGrant } from "@/hooks/use-prayer-audio";
import type { Language } from "@/lib/prayer";

// Fixtures are invented. The spoken text is a placeholder, never a real prayer or need.
const grant: PlaybackGrant = {
  spoken: "Fixture text only.",
  passageId: null,
  expires: 0,
  signature: "0".repeat(64),
};

type Copy = {
  listen: string;
  busy: string;
  timeout: string;
  expired: string;
  offline: string;
  used: string;
  paused: string;
  error: string;
};

// The exact copy the player shows. A change here must be a deliberate copy decision.
const copy: Record<Language, Copy> = {
  en: {
    listen: "Listen to this prayer",
    busy: "The voice service is busy right now. Please try again in a minute.",
    timeout: "The voice took too long to get ready. Please try again, or read the prayer.",
    expired: "Listening for this prayer has expired. Please start a new prayer.",
    offline: "You seem to be offline. Connect to the internet and try again, or read the prayer.",
    used: "This prayer's voice has already been played. You can still read it here.",
    paused: "The voice is paused for now. You can still read the prayer here.",
    error: "The voice couldn’t start just now. You can read the prayer or try again.",
  },
  ml: {
    listen: "പ്രാർത്ഥന ശ്രവിക്കുക",
    busy: "ശബ്ദസേവനം ഇപ്പോൾ തിരക്കിലാണ്. ഒരു മിനിറ്റിനു ശേഷം വീണ്ടും ശ്രമിക്കുക.",
    timeout:
      "ശബ്ദം തയ്യാറാകാൻ കൂടുതൽ സമയമെടുത്തു. വീണ്ടും ശ്രമിക്കുക, അല്ലെങ്കിൽ പ്രാർത്ഥന വായിക്കുക.",
    expired: "ഈ പ്രാർത്ഥനയുടെ ശ്രവണസമയം കഴിഞ്ഞു. പുതിയ പ്രാർത്ഥന ആരംഭിക്കുക.",
    offline: "ഇന്റർനെറ്റ് ബന്ധമില്ല. ബന്ധം വരുമ്പോൾ വീണ്ടും ശ്രമിക്കുക. പ്രാർത്ഥന വായിക്കാം.",
    used: "ഈ പ്രാർത്ഥനയുടെ ശബ്ദം ഇതിനകം കേട്ടുകഴിഞ്ഞു. പ്രാർത്ഥന ഇവിടെ വായിക്കാം.",
    paused: "ശബ്ദസേവനം ഇപ്പോൾ താൽക്കാലികമായി നിർത്തിവച്ചിരിക്കുന്നു. പ്രാർത്ഥന ഇവിടെ വായിക്കാം.",
    error: "ശബ്ദം ഇപ്പോൾ ലഭ്യമല്ല. പ്രാർത്ഥന വായിക്കാം, അല്ലെങ്കിൽ വീണ്ടും ശ്രമിക്കുക.",
  },
};

// Mirrors the speech route: a JSON error body with the matching HTTP status.
function voiceReply(status: number, error = "fixture") {
  return vi.fn(async () => new Response(JSON.stringify({ error }), { status }));
}

function Harness({ language, playback }: { language: Language; playback: PlaybackGrant }) {
  const audio = usePrayerAudio(language, playback);
  return <PrayerPlayer language={language} audio={audio} />;
}

function renderPlayer(language: Language, playback: PlaybackGrant = grant) {
  return render(<Harness language={language} playback={playback} />);
}

// The live region is always on the page, so wait for its words rather than for the region.
async function expectStatus(text: string) {
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe(text));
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

  // Listen starts a silent sound at once, and jsdom cannot play anything.
  beforeEach(stubAudio);

  it("says the voice is busy when the service returns 429", async () => {
    const fetchMock = voiceReply(429);
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer(language);

    pressListen();

    await expectStatus(text.busy);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("says the voice took too long when the service returns 504", async () => {
    vi.stubGlobal("fetch", voiceReply(504));
    renderPlayer(language);

    pressListen();

    await expectStatus(text.timeout);
  });

  it("says the listening window has expired when the grant returns 403", async () => {
    vi.stubGlobal("fetch", voiceReply(403));
    renderPlayer(language);

    pressListen();

    await expectStatus(text.expired);
  });

  it("says the voice was already played when both uses are spent", async () => {
    vi.stubGlobal("fetch", voiceReply(403, "used"));
    renderPlayer(language);

    pressListen();

    await expectStatus(text.used);
  });

  it("says the voice is paused, without asking to try again, on 503", async () => {
    vi.stubGlobal("fetch", voiceReply(503, "unavailable"));
    renderPlayer(language);

    pressListen();

    await expectStatus(text.paused);
    expect(text.paused).not.toMatch(/try again|വീണ്ടും ശ്രമിക്കുക/i);
  });

  it("keeps an empty live region mounted before anything goes wrong", () => {
    renderPlayer(language);

    const region = screen.getByRole("status");
    expect(region.textContent).toBe("");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("aria-atomic", "true");
  });

  it("shows an offline message and makes no request when the browser is offline", async () => {
    setOnline(false);
    const fetchMock = voiceReply(200);
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer(language);

    pressListen();

    await expectStatus(text.offline);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

// Stands in for the browser audio element so the prayer can reach "playing" in jsdom. It records
// every source played, in order, on every element created.
const played: string[] = [];
const elements: FakeAudio[] = [];
let rejects: (src: string) => boolean = () => false;

class FakeAudio {
  duration = 0;
  currentTime = 0;
  src = "";
  ontimeupdate: (() => void) | null = null;
  onended: (() => void) | null = null;
  constructor() {
    elements.push(this);
  }
  play() {
    played.push(this.src);
    return rejects(this.src) ? Promise.reject(new Error("fixture refusal")) : Promise.resolve();
  }
  pause() {}
}

function stubAudio() {
  let blobs = 0;
  vi.stubGlobal("Audio", FakeAudio);
  Object.assign(URL, {
    createObjectURL: vi.fn(() => `blob:fixture-${++blobs}`),
    revokeObjectURL: vi.fn(),
  });
}

const partOf = (init?: RequestInit) => JSON.parse(String(init?.body)).part as string;
const audioReply = () => new Response(new Blob(["fixture"]), { status: 200 });
const listenButton = () => screen.getByRole("button", { name: copy.en.listen });

describe("PrayerPlayer playback", () => {
  beforeEach(() => {
    played.length = 0;
    elements.length = 0;
    rejects = () => false;
    stubAudio();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("plays a silent file inside the tap, then swaps the voice into the same element", async () => {
    const fetchMock = vi.fn(async () => audioReply());
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer("en");

    fireEvent.click(listenButton());

    // Checked straight after the click, before any reply: this is what a browser's rule needs.
    expect(played).toEqual(["/audio/silence.mp3"]);
    expect(await screen.findByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(played).toEqual(["/audio/silence.mp3", "blob:fixture-1"]);
    expect(elements).toHaveLength(1);
  });

  it("replays from memory without a second request or a second silence", async () => {
    const fetchMock = vi.fn(async () => audioReply());
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer("en");
    fireEvent.click(listenButton());
    await screen.findByRole("button", { name: "Pause" });
    act(() => elements[0]!.onended?.());

    await act(async () => fireEvent.click(listenButton()));

    expect(played).toEqual(["/audio/silence.mp3", "blob:fixture-1", "blob:fixture-1"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries only the failed prayer and keeps the Scripture it already has", async () => {
    let prayerCalls = 0;
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (partOf(init) === "prayer" && ++prayerCalls === 1)
        return new Response("{}", { status: 502 });
      return audioReply();
    });
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer("en", { ...grant, passageId: "fixture-passage" });
    fireEvent.click(listenButton());
    await expectStatus(copy.en.error);

    fireEvent.click(listenButton());

    expect(await screen.findByRole("button", { name: "Pause" })).toBeInTheDocument();
    const parts = fetchMock.mock.calls.map(([, init]) => partOf(init));
    expect(parts.filter((part) => part === "prayer")).toHaveLength(2);
    expect(parts.filter((part) => part === "scripture")).toHaveLength(1);
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("keeps the prayer playing when only the scripture request is busy", async () => {
    // The scripture reply waits until the prayer is already playing, the case that matters:
    // a late busy reply must not stop the prayer's controls from working.
    let releaseScripture: () => void = () => {};
    const scriptureReleased = new Promise<void>((resolve) => {
      releaseScripture = resolve;
    });
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (partOf(init) === "prayer") return audioReply();
      await scriptureReleased;
      return new Response("{}", { status: 429 });
    });
    vi.stubGlobal("fetch", fetchMock);
    renderPlayer("en", { ...grant, passageId: "fixture-passage" });

    fireEvent.click(listenButton());
    expect(await screen.findByRole("button", { name: "Pause" })).toBeInTheDocument();
    // Now the scripture reply arrives. Give the component time to handle it.
    releaseScripture();
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("returns quietly to idle when the Scripture sound will not play", async () => {
    // The Scripture reply arrives first, so it holds the first address.
    rejects = (src) => src === "blob:fixture-1";
    let prayerReply: (response: Response) => void = () => {};
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init?: RequestInit) =>
        partOf(init) === "scripture"
          ? Promise.resolve(audioReply())
          : new Promise<Response>((resolve) => {
              prayerReply = resolve;
            }),
      ),
    );
    renderPlayer("en", { ...grant, passageId: "fixture-passage" });
    fireEvent.click(listenButton());
    await act(async () => new Promise((resolve) => setTimeout(resolve, 10)));
    await act(async () => prayerReply(audioReply()));
    await screen.findByRole("button", { name: "Pause" });

    vi.useFakeTimers();
    act(() => elements[0]!.onended?.());
    await act(async () => vi.advanceTimersByTimeAsync(1200));

    expect(played.at(-1)).toBe("blob:fixture-1");
    expect(listenButton()).toBeEnabled();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("releases its sound addresses when the prayer leaves the screen", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => audioReply()),
    );
    const view = renderPlayer("en");
    fireEvent.click(listenButton());
    await screen.findByRole("button", { name: "Pause" });
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    view.unmount();

    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:fixture-1");
  });
});
