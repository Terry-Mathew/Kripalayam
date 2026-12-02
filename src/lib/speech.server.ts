import { getWaitUntil } from "./edge-env.server";
import { speechRequest, WAVESPEED_API } from "./speech";

// A full Malayalam prayer (~750 characters) took 27 s on eleven-v3 and 30 s on eleven-v4 in testing (2026-12-02).
// WaveSpeed's sync mode allows ~110 s, so 60 s leaves room without hanging forever.
export const SPEECH_TIMEOUT_MS = 60_000;
const DELETE_TIMEOUT_MS = 5_000;
const INSUFFICIENT_CREDITS = 1407;

export type SpeechOutcome =
  | { status: "ok"; audio: Uint8Array<ArrayBuffer> }
  | { status: "busy" | "credits" | "timeout" | "unavailable" };

type Envelope = {
  code?: number;
  data?: { id?: string; status?: string; code?: number; outputs?: unknown[] };
};

function decode(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

// WaveSpeed keeps finished outputs for up to 7 days; delete the task as soon as
// the audio is in hand. A failed delete never blocks playback, and this never rejects.
async function deleteTask(id: string, apiKey: string, fetcher: typeof fetch) {
  await fetcher(`${WAVESPEED_API}/predictions/delete`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ids: [id] }),
    signal: AbortSignal.timeout(DELETE_TIMEOUT_MS),
  }).catch(() => null);
}

// Speaks signed, name-free text. Errors map to fixed states; nothing about the
// text or the provider response is logged or returned.
export async function synthesizeSpeech(
  text: string,
  apiKey: string,
  fetcher: typeof fetch = fetch,
): Promise<SpeechOutcome> {
  const request = speechRequest(text);
  let timedOut = false;
  const response = await fetcher(request.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(request.body),
    signal: AbortSignal.timeout(SPEECH_TIMEOUT_MS),
  }).catch((error: unknown) => {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError"))
      timedOut = true;
    return null;
  });
  if (timedOut) return { status: "timeout" };
  if (!response) return { status: "unavailable" };
  if (response.status === 429) return { status: "busy" };
  const envelope = (await response.json().catch(() => null)) as Envelope | null;
  if (!envelope) return { status: "unavailable" };
  const task = envelope.data;
  const credits = envelope.code === INSUFFICIENT_CREDITS || task?.code === INSUFFICIENT_CREDITS;
  const output = task?.outputs?.[0];
  const audio =
    response.ok &&
    task?.status === "completed" &&
    typeof output === "string" &&
    !/^https?:/.test(output)
      ? output
      : null;
  if (task?.id) {
    // On Cloudflare the delete finishes after the response, so the listener does not wait for it.
    const removal = deleteTask(task.id, apiKey, fetcher);
    const waitUntil = getWaitUntil();
    if (waitUntil) waitUntil(removal);
    else await removal;
  }
  if (credits) return { status: "credits" };
  if (!audio) return { status: "unavailable" };
  try {
    return { status: "ok", audio: decode(audio) };
  } catch {
    return { status: "unavailable" };
  }
}
