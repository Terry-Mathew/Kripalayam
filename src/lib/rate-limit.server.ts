import { getEdgeEnv } from "./edge-env.server";
import { sha256Hex } from "./signing";

type RateLimiter = { limit(options: { key: string }): Promise<{ success: boolean }> };

export type RateLimitName = "prayer" | "speech";
export type RateLimitResult = "allowed" | "limited" | "unconfigured";

// Binding names must match the `ratelimits` entries in vite.config.ts (nitro writes them to wrangler).
const BINDING: Record<RateLimitName, string> = {
  prayer: "PRAYER_RATE_LIMIT",
  speech: "SPEECH_RATE_LIMIT",
};

// Limits are per visitor, per Cloudflare location. The client IP is hashed before it becomes the
// limiter key, so the raw address is never stored or logged.
//
// "unconfigured" means a deployed Worker is missing its binding, or the limiter failed. Callers
// fail closed on it so a misconfigured deploy cannot run without protection.
export async function checkRateLimit(
  name: RateLimitName,
  clientIp: string | undefined,
): Promise<RateLimitResult> {
  const env = getEdgeEnv();
  // No Cloudflare env means local development or tests; there is nothing to enforce against.
  if (!env) return "allowed";
  const limiter = env[BINDING[name]] as RateLimiter | undefined;
  if (!limiter || typeof limiter.limit !== "function") return "unconfigured";
  try {
    const key = `${name}:${await sha256Hex(clientIp ?? "unknown")}`;
    const { success } = await limiter.limit({ key });
    return success ? "allowed" : "limited";
  } catch {
    return "unconfigured";
  }
}
