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

function ipv6Groups(address: string): number[] | null {
  // A trailing dotted IPv4 part stands for the last two groups.
  const text = address.replace(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/, (_match, a, b, c, d) =>
    [Number(a) * 256 + Number(b), Number(c) * 256 + Number(d)]
      .map((group) => group.toString(16))
      .join(":"),
  );
  const halves = text.split("::");
  if (halves.length > 2) return null;
  const [head = [], tail = []] = halves.map((half) => (half ? half.split(":") : []));
  const missing = 8 - head.length - tail.length;
  if (halves.length === 2 ? missing < 1 : missing !== 0) return null;
  const groups = [...head, ...Array<string>(missing).fill("0"), ...tail];
  if (!groups.every((group) => /^[0-9a-f]{1,4}$/.test(group))) return null;
  return groups.map((group) => parseInt(group, 16));
}

// One IPv6 subscriber usually holds a whole /64, so the lower 64 bits cost nothing to change. Those
// addresses share a bucket. IPv4 stays exact, also when written as an IPv4-mapped IPv6 address.
// Anything unreadable is kept as it is.
function visitorBucket(address: string) {
  if (!address.includes(":")) return address;
  const groups = ipv6Groups(address.toLowerCase().replace(/%.*$/, ""));
  if (!groups) return address;
  if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff)
    return groups
      .slice(6)
      .flatMap((group) => [group >> 8, group & 0xff])
      .join(".");
  return `${groups
    .slice(0, 4)
    .map((group) => group.toString(16))
    .join(":")}::/64`;
}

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
    const key = `${name}:${await sha256Hex(visitorBucket(clientIp ?? "unknown"))}`;
    const { success } = await limiter.limit({ key });
    return success ? "allowed" : "limited";
  } catch {
    return "unconfigured";
  }
}
