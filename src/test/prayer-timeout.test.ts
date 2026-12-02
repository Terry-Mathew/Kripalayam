// @vitest-environment node
// Runs the real AI library with the network fully stubbed, so abort and retry behaviour is the
// library's own. No call leaves the machine.
import { afterEach, describe, expect, it, vi } from "vitest";
import { PRAYER_ATTEMPT_TIMEOUT_MS, writePrayer } from "@/lib/prayer.server";

const request = {
  need: "Invented need for a test.",
  language: "en" as const,
  tradition: "catholic" as const,
  category: null,
  placeholders: [],
};

// A provider that never answers; it only ends when the caller's signal aborts.
function hangingProvider() {
  const fetchMock = vi.fn(
    (_url: unknown, init: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        const signal = init.signal!;
        if (signal.aborted) reject(signal.reason);
        else signal.addEventListener("abort", () => reject(signal.reason));
      }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

// Replaces the 25 s clock with a 20 ms one and records what was asked for.
function fastTimeouts() {
  const asked: number[] = [];
  vi.spyOn(AbortSignal, "timeout").mockImplementation((ms: number) => {
    asked.push(ms);
    const controller = new AbortController();
    setTimeout(() => controller.abort(new DOMException("timed out", "TimeoutError")), 20);
    return controller.signal;
  });
  return asked;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("prayer provider time limits", () => {
  it("allows each attempt 25 seconds", () => {
    expect(PRAYER_ATTEMPT_TIMEOUT_MS).toBe(25_000);
  });

  it("ends as unavailable when the provider never answers", async () => {
    const asked = fastTimeouts();
    const fetchMock = hangingProvider();
    expect(await writePrayer(request, "key")).toEqual({ status: "unavailable" });
    expect(asked).toEqual([PRAYER_ATTEMPT_TIMEOUT_MS]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  }, 2_000);

  it("still applies its own time limit when the caller passes a signal", async () => {
    fastTimeouts();
    hangingProvider();
    const caller = new AbortController();
    expect(await writePrayer(request, "key", caller.signal)).toEqual({ status: "unavailable" });
    expect(caller.signal.aborted).toBe(false);
  }, 2_000);

  it("stops early when the caller aborts", async () => {
    const fetchMock = hangingProvider();
    const caller = new AbortController();
    setTimeout(() => caller.abort(), 20);
    expect(await writePrayer(request, "key", caller.signal)).toEqual({ status: "unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  }, 2_000);

  it("retries a failing provider only once", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response('{"error":{"message":"down"}}', {
          status: 500,
          headers: { "content-type": "application/json", "retry-after-ms": "1" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    expect(await writePrayer(request, "key")).toEqual({ status: "unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
