// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { getWaitUntil, runWithWaitUntil } from "@/lib/edge-env.server";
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
  it("asks WaveSpeed's ElevenLabs v4 for the owner's voice, synchronously, as base64", () => {
    const request = speechRequest("[calmly] Loving Father. Amen.");
    expect(request.url).toBe("https://api.wavespeed.ai/api/v3/elevenlabs/eleven-v4");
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
    expect(submitUrl).toBe("https://api.wavespeed.ai/api/v3/elevenlabs/eleven-v4");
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

  it("maps a request timeout to timeout", async () => {
    const fetcher = vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError"));
    expect(await synthesizeSpeech("Amen.", "key", fetcher)).toEqual({ status: "timeout" });
  });

  it("is unavailable on a network error, bad JSON, or a URL instead of audio", async () => {
    const cases = [
      vi.fn().mockRejectedValue(new Error("network failed")),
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

describe("deleting the WaveSpeed task without delaying audio", () => {
  // A delete request that stays open until the test releases it.
  function slowDelete() {
    let release!: () => void;
    const pending = new Promise<Response>((resolve) => {
      release = () => resolve(json({}));
    });
    const fetcher = vi.fn().mockResolvedValueOnce(completed()).mockReturnValueOnce(pending);
    return { fetcher, release };
  }

  it("hands the delete to waitUntil and returns audio at once", async () => {
    const { fetcher, release } = slowDelete();
    const tasks: Promise<unknown>[] = [];
    const ctx = { waitUntil: (task: Promise<unknown>) => void tasks.push(task) };
    const result = await runWithWaitUntil(ctx, () => synthesizeSpeech("Amen.", "key", fetcher));
    expect(result.status).toBe("ok");
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(tasks).toHaveLength(1);
    release();
    await tasks[0];
  }, 2_000);

  it("waits for the delete when there is no waitUntil", async () => {
    const { fetcher, release } = slowDelete();
    let settled = false;
    const run = synthesizeSpeech("Amen.", "key", fetcher).then((result) => {
      settled = true;
      return result;
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(settled).toBe(false);
    release();
    expect((await run).status).toBe("ok");
  }, 2_000);

  it("calls waitUntil on its own context object", async () => {
    const ctx = {
      tasks: [] as Promise<unknown>[],
      waitUntil(task: Promise<unknown>) {
        this.tasks.push(task);
      },
    };
    runWithWaitUntil(ctx, () => getWaitUntil()!(Promise.resolve()));
    expect(ctx.tasks).toHaveLength(1);
  });

  it("keeps overlapping requests on their own context", async () => {
    const seen: string[] = [];
    const ctx = (name: string) => ({ waitUntil: () => void seen.push(name) });
    const later = (ms: number) => async () => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      getWaitUntil()!(Promise.resolve());
    };
    await Promise.all([
      runWithWaitUntil(ctx("slow"), later(20)),
      runWithWaitUntil(ctx("fast"), later(1)),
    ]);
    expect(seen).toEqual(["fast", "slow"]);
    expect(getWaitUntil()).toBeUndefined();
  });

  it("offers no waitUntil when the platform gives no context", () => {
    expect(runWithWaitUntil(undefined, () => getWaitUntil())).toBeUndefined();
    expect(runWithWaitUntil({}, () => getWaitUntil())).toBeUndefined();
  });
});
