import { describe, expect, it, vi } from "vitest";
import { speechRequest } from "@/lib/speech";
import { SPEECH_TIMEOUT_MS, synthesizeSpeech } from "@/lib/speech.server";

const mp3 = new Uint8Array([0x49, 0x44, 0x33, 1, 2, 3]);
const base64 = btoa(String.fromCharCode(...mp3));

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function completed() {
  return json({ code: 200, data: { id: "task-1", status: "completed", outputs: [base64] } });
}

describe("prayer voice request", () => {
  it("asks WaveSpeed's ElevenLabs v3 for the owner's voice, synchronously, as base64", () => {
    const request = speechRequest("[calmly] Loving Father. Amen.");
    expect(request.url).toBe("https://api.wavespeed.ai/api/v3/elevenlabs/eleven-v3");
    expect(request.body).toEqual({
      text: "[calmly] Loving Father. Amen.",
      voice_id: "9vXHtvwThRIkqqC4GqoK",
      stability: 0.5,
      enable_sync_mode: true,
      enable_base64_output: true,
    });
  });
});

describe("synthesizeSpeech", () => {
  it("waits long enough for a full Malayalam prayer (27 s measured) but below WaveSpeed's 110 s", () => {
    expect(SPEECH_TIMEOUT_MS).toBeGreaterThanOrEqual(45_000);
    expect(SPEECH_TIMEOUT_MS).toBeLessThan(110_000);
  });

  it("returns decoded audio and deletes the task from WaveSpeed", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(completed()).mockResolvedValueOnce(json({}));
    const result = await synthesizeSpeech("[calmly] Amen.", "key", fetcher);
    expect(result).toEqual({ status: "ok", audio: mp3 });
    const [submitUrl, submit] = fetcher.mock.calls[0]!;
    expect(submitUrl).toBe("https://api.wavespeed.ai/api/v3/elevenlabs/eleven-v3");
    expect(submit.headers.Authorization).toBe("Bearer key");
    expect(submit.signal).toBeInstanceOf(AbortSignal);
    const [deleteUrl, remove] = fetcher.mock.calls[1]!;
    expect(deleteUrl).toBe("https://api.wavespeed.ai/api/v3/predictions/delete");
    expect(JSON.parse(remove.body)).toEqual({ ids: ["task-1"] });
  });

  it("still returns audio when deleting the task fails", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(completed())
      .mockRejectedValueOnce(new Error("offline"));
    expect((await synthesizeSpeech("Amen.", "key", fetcher)).status).toBe("ok");
  });

  it("maps a rate limit to busy", async () => {
    const fetcher = vi.fn().mockResolvedValue(json({ code: 429 }, 429));
    expect(await synthesizeSpeech("Amen.", "key", fetcher)).toEqual({ status: "busy" });
  });

  it("maps insufficient credits (code 1407) to credits, at either level", async () => {
    const top = vi.fn().mockResolvedValue(json({ code: 1407, message: "insufficient_credits" }));
    const nested = vi
      .fn()
      .mockResolvedValueOnce(json({ code: 200, data: { id: "t", status: "failed", code: 1407 } }))
      .mockResolvedValueOnce(json({}));
    expect(await synthesizeSpeech("Amen.", "key", top)).toEqual({ status: "credits" });
    expect(await synthesizeSpeech("Amen.", "key", nested)).toEqual({ status: "credits" });
  });

  it("treats a sync-mode timeout (still processing) as unavailable and deletes the task", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        json({ code: 200, data: { id: "t2", status: "processing", code: 5004 } }),
      )
      .mockResolvedValueOnce(json({}));
    expect(await synthesizeSpeech("Amen.", "key", fetcher)).toEqual({ status: "unavailable" });
    expect(JSON.parse(fetcher.mock.calls[1]![1].body)).toEqual({ ids: ["t2"] });
  });

  it("is unavailable on a network error, a timeout, bad JSON, or a URL instead of audio", async () => {
    const cases = [
      vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError")),
      vi.fn().mockResolvedValue(new Response("not json", { status: 200 })),
      vi.fn().mockResolvedValue(json({ code: 401 }, 401)),
      vi
        .fn()
        .mockResolvedValueOnce(
          json({
            code: 200,
            data: { id: "t3", status: "completed", outputs: ["https://x/a.mp3"] },
          }),
        )
        .mockResolvedValueOnce(json({})),
    ];
    for (const fetcher of cases)
      expect(await synthesizeSpeech("Amen.", "key", fetcher)).toEqual({ status: "unavailable" });
  });
});
