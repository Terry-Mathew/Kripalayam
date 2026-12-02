// Limits how often one signed playback grant can buy voice. Only a hash of the signature and part is
// kept; prayer text never reaches this module.
//
// Today the counts live in memory, so each Worker instance counts for itself: this slows a replay,
// it is not a global limit. A future PLAYBACK_GUARD binding (for example a Durable Object) can count
// across instances without changing the callers.
import { getEdgeEnv } from "./edge-env.server";
import { sha256Hex } from "./signing";

export const MAX_USES_PER_PART = 2; // one listen and one retry

type GuardBinding = {
  consume(options: { key: string; limit: number; expires: number }): Promise<{ success: boolean }>;
};

export type PlaybackUse = "allowed" | "exhausted" | "unconfigured";

const uses = new Map<string, { count: number; expires: number }>();

function countInMemory(key: string, expires: number, now: number): PlaybackUse {
  for (const [stored, entry] of uses) if (entry.expires < now) uses.delete(stored);
  const entry = uses.get(key) ?? { count: 0, expires };
  if (entry.count >= MAX_USES_PER_PART) return "exhausted";
  uses.set(key, { count: entry.count + 1, expires });
  return "allowed";
}

// Call only with a verified signature, so forged requests cannot fill the memory or spend uses.
export async function claimPlaybackUse(
  signature: string,
  part: "prayer" | "scripture",
  expires: number,
  now = Date.now(),
): Promise<PlaybackUse> {
  const key = await sha256Hex(`${signature}:${part}`);
  const binding = getEdgeEnv()?.["PLAYBACK_GUARD"] as GuardBinding | undefined;
  // Reading and writing the count happen without an await between them, so parallel requests
  // cannot both take the last use.
  if (!binding) return countInMemory(key, expires, now);
  try {
    const { success } = await binding.consume({ key, limit: MAX_USES_PER_PART, expires });
    return success ? "allowed" : "exhausted";
  } catch {
    return "unconfigured";
  }
}
