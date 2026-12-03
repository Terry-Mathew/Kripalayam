import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PrayerResult } from "@/components/prayer-result";
import type { PrayerResultData } from "@/hooks/use-prayer-session";
import type { Language } from "@/lib/prayer";

// Every fixture is invented. The "shared" marker stands for the need, which must never leave in a
// file or a share. The name stands for one restored on the person's own screen.
const SHARED = "FIXTURE-SHARED-NEED about [N1]";
const PARAGRAPHS = ["Fixture first paragraph for Fixturename.", "Fixture second paragraph. Amen."];
const PRAYER_TEXT = PARAGRAPHS.join("\n\n");

const disclaimer: Record<Language, string> = {
  en: "Written with AI. Read with discernment; it is not a substitute for your pastor or priest.",
  ml: "AI സഹായത്തോടെ എഴുതിയത്. വിവേകത്തോടെ വായിക്കുക. നിങ്ങളുടെ വൈദികനോ പാസ്റ്റർക്കോ പകരമല്ല.",
};

const copy: Record<
  Language,
  {
    listen: string;
    copy: string;
    copied: string;
    share: string;
    saveVoice: string;
    saveText: string;
    note: string;
    copyFailed: string;
    shareFailed: string;
  }
> = {
  en: {
    listen: "Listen to this prayer",
    copy: "Copy prayer",
    copied: "Copied ✓",
    share: "Share",
    saveVoice: "Save voice (.mp3)",
    saveText: "Save text (.txt)",
    note: "Saved files are yours. Kripalayam keeps no copy. Names appear in the text file, not in the voice file.",
    copyFailed: "Copying didn't work. You can select the prayer and copy it, or save it.",
    shareFailed: "Sharing didn't work. You can copy or save the prayer instead.",
  },
  ml: {
    listen: "പ്രാർത്ഥന ശ്രവിക്കുക",
    copy: "പ്രാർത്ഥന പകർത്തുക",
    copied: "പകർത്തി ✓",
    share: "പങ്കുവയ്ക്കുക",
    saveVoice: "ശബ്ദം സേവ് ചെയ്യുക (.mp3)",
    saveText: "എഴുത്ത് സേവ് ചെയ്യുക (.txt)",
    note: "സേവ് ചെയ്യുന്ന ഫയലുകൾ നിങ്ങളുടേതാണ്; കൃപാലയം പകർപ്പ് സൂക്ഷിക്കുന്നില്ല. പേരുകൾ എഴുത്തിൽ മാത്രമാണുള്ളത്, ശബ്ദത്തിലില്ല.",
    copyFailed: "പകർത്താൻ കഴിഞ്ഞില്ല. പ്രാർത്ഥന തിരഞ്ഞെടുത്ത് പകർത്തുകയോ സേവ് ചെയ്യുകയോ ചെയ്യാം.",
    shareFailed: "പങ്കുവയ്ക്കാൻ കഴിഞ്ഞില്ല. പ്രാർത്ഥന പകർത്തുകയോ സേവ് ചെയ്യുകയോ ചെയ്യാം.",
  },
};

function result(language: Language): PrayerResultData {
  return {
    language,
    paragraphs: PARAGRAPHS,
    shared: SHARED,
    grant: {
      spoken: "Fixture spoken text.",
      passageId: null,
      expires: 0,
      signature: "0".repeat(64),
    },
  };
}

function show(language: Language, prayerLanguage: Language = language) {
  return render(
    <PrayerResult language={language} result={result(prayerLanguage)} supportNote={false} />,
  );
}

class FakeAudio {
  duration = 0;
  currentTime = 0;
  src = "";
  ontimeupdate = null;
  onended = null;
  play() {
    return Promise.resolve();
  }
  pause() {}
}

const blobs = new Map<string, Blob>();
const downloads: { name: string; href: string }[] = [];
const revoke = vi.fn();
const fetchMock = vi.fn(async () => new Response(new Blob(["fixture"]), { status: 200 }));
const logs: ReturnType<typeof vi.spyOn>[] = [];

function stubNavigator(key: "clipboard" | "share" | "canShare", value: unknown) {
  Object.defineProperty(window.navigator, key, { configurable: true, value });
}

// jsdom's Blob has no text(), so read it the older way.
function readText(blob: Blob) {
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });
}

beforeEach(() => {
  blobs.clear();
  downloads.length = 0;
  let count = 0;
  Object.assign(URL, {
    createObjectURL: vi.fn((blob: Blob) => {
      const url = `blob:fixture-${++count}`;
      blobs.set(url, blob);
      return url;
    }),
    revokeObjectURL: revoke,
  });
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    downloads.push({ name: this.download, href: this.getAttribute("href") ?? "" });
  });
  logs.length = 0;
  for (const method of ["error", "warn", "log", "info"] as const)
    logs.push(vi.spyOn(console, method).mockImplementation(() => {}));
  vi.stubGlobal("Audio", FakeAudio);
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  revoke.mockClear();
  fetchMock.mockClear();
  for (const key of ["clipboard", "share", "canShare"])
    Reflect.deleteProperty(window.navigator, key);
  localStorage.clear();
});

function expectNoLogs() {
  for (const log of logs) expect(log).not.toHaveBeenCalled();
}

describe.each(["en", "ml"] as const)("Prayer actions (%s)", (language) => {
  const text = copy[language];
  const button = (name: string) => screen.getByRole("button", { name });
  const press = async (name: string) => act(async () => fireEvent.click(button(name)));
  async function loadVoice() {
    await press(text.listen);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  }

  it("offers copy, share and text, and says plainly what saving means", () => {
    show(language);

    expect(button(text.copy)).toBeEnabled();
    expect(button(text.share)).toBeEnabled();
    expect(button(text.saveText)).toBeEnabled();
    expect(screen.getByText(text.note)).toBeInTheDocument();
  });

  it("copies the prayer inside the tap and then says so for a moment", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(() => Promise.resolve());
    stubNavigator("clipboard", { writeText });
    show(language);

    fireEvent.click(button(text.copy));

    // No await before this line: some browsers allow copying only during the tap.
    expect(writeText).toHaveBeenCalledWith(PRAYER_TEXT);
    await act(async () => {});
    expect(button(text.copied)).toBeInTheDocument();
    await act(async () => vi.advanceTimersByTimeAsync(3000));
    expect(button(text.copy)).toBeInTheDocument();
  });

  it.each([
    ["the browser refuses", { writeText: () => Promise.reject(new Error("fixture")) }],
    ["there is no clipboard", undefined],
  ])("says calmly that copying failed when %s", async (_name, clipboard) => {
    stubNavigator("clipboard", clipboard);
    show(language);

    await press(text.copy);

    expect(screen.getByText(text.copyFailed)).toBeInTheDocument();
    expectNoLogs();
  });

  it("saves a text file with the prayer and the AI note, never the need", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 0, 5, 23, 30));
    show(language);

    await press(text.saveText);

    expect(downloads).toEqual([
      { name: "kripalayam-prayer-2026-01-05.txt", href: "blob:fixture-1" },
    ]);
    const saved = blobs.get("blob:fixture-1")!;
    expect(saved.type).toBe("text/plain;charset=utf-8");
    vi.useRealTimers();
    const content = await readText(saved);
    expect(content).toBe(`${PRAYER_TEXT}\n\n${disclaimer[language]}`);
    expect(content).not.toContain("FIXTURE-SHARED-NEED");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the file address alive until the prayer leaves the screen", async () => {
    const view = show(language);

    await press(text.saveText);
    await press(text.saveText);

    expect(revoke).not.toHaveBeenCalled();
    expect(blobs.size).toBe(1);
    view.unmount();
    expect(revoke).toHaveBeenCalledWith("blob:fixture-1");
  });

  it("offers the voice file only after the voice is in memory, and never buys it again", async () => {
    show(language);
    expect(screen.queryByRole("button", { name: text.saveVoice })).toBeNull();

    await loadVoice();
    await press(text.saveVoice);
    await press(text.saveVoice);

    const file = { name: "kripalayam-prayer.mp3", href: "blob:fixture-1" };
    expect(downloads).toEqual([file, file]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(revoke).not.toHaveBeenCalled();
  });

  it("does not offer a voice file when the voice could not be made", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 502 }));
    show(language);

    await press(text.listen);

    expect(screen.queryByRole("button", { name: text.saveVoice })).toBeNull();
  });

  it("shares the prayer words inside the tap, without the need", async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    stubNavigator("share", share);
    show(language);

    fireEvent.click(button(text.share));

    expect(share).toHaveBeenCalledTimes(1);
    expect(share.mock.calls[0]?.[0]).toStrictEqual({ text: PRAYER_TEXT });
    await act(async () => {});
    expect(fetchMock).not.toHaveBeenCalled();
    expect(downloads).toEqual([]);
  });

  it("adds the voice file to a share when it is loaded and the browser accepts files", async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    const canShare = vi.fn((_data: ShareData) => true);
    stubNavigator("share", share);
    stubNavigator("canShare", canShare);
    show(language);
    await loadVoice();

    await press(text.share);

    const data = share.mock.calls[0]![0];
    expect(data.text).toBe(PRAYER_TEXT);
    expect(data.files).toHaveLength(1);
    expect(data.files![0]!.name).toBe("kripalayam-prayer.mp3");
    expect(data.files![0]!.type).toBe("audio/mpeg");
    expect(canShare).toHaveBeenCalledWith({ files: data.files });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("shares words only when the browser cannot share files", async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    stubNavigator("share", share);
    stubNavigator("canShare", () => false);
    show(language);
    await loadVoice();

    await press(text.share);

    expect(share.mock.calls[0]?.[0]).toStrictEqual({ text: PRAYER_TEXT });
  });

  it("saves the text file when the browser has no share sheet", async () => {
    stubNavigator("share", undefined);
    show(language);

    await press(text.share);

    expect(downloads).toHaveLength(1);
    expect(downloads[0]?.name).toMatch(/^kripalayam-prayer-\d{4}-\d{2}-\d{2}\.txt$/);
  });

  it("stays quiet when the person closes the share sheet", async () => {
    stubNavigator("share", () => Promise.reject(new DOMException("fixture", "AbortError")));
    show(language);

    await press(text.share);

    expect(screen.queryByText(text.shareFailed)).toBeNull();
    expect(downloads).toEqual([]);
    expectNoLogs();
  });

  it("says calmly when sharing really fails, without logging", async () => {
    stubNavigator("share", () => Promise.reject(new DOMException("fixture", "NotAllowedError")));
    show(language);

    await press(text.share);

    expect(screen.getByText(text.shareFailed)).toBeInTheDocument();
    expectNoLogs();
  });

  it("writes nothing to device storage", async () => {
    stubNavigator("clipboard", { writeText: () => Promise.resolve() });
    show(language);
    await loadVoice();

    await press(text.copy);
    await press(text.saveText);
    await press(text.saveVoice);

    expect(Object.keys(localStorage)).toEqual([]);
    expect(Object.keys(sessionStorage)).toEqual([]);
  });
});

describe("Prayer actions after a language change", () => {
  it("labels buttons in the interface language and keeps the file in the prayer's", async () => {
    show("ml", "en");

    await act(async () => fireEvent.click(screen.getByRole("button", { name: copy.ml.saveText })));

    expect(await readText(blobs.get("blob:fixture-1")!)).toContain(disclaimer.en);
  });
});
