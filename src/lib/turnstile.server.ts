// Cloudflare Turnstile server check. The widget alone does not protect anything: every token must be
// verified here, and a token can be used only once. The client sets the action to "prayer", so a token
// made for another form is rejected.
import { getEdgeEnv } from "./edge-env.server";
import { TURNSTILE_ACTION_NAME } from "./turnstile-action";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
// Cloudflare's documented always-pass test secret answers without an action, so the action check
// cannot apply to it. It is for local development only: a deployed Worker refuses it unless
// ALLOW_TEST_TURNSTILE is exactly "true".
const ALWAYS_PASS_TEST_SECRET = "1x0000000000000000000000000000000AA";
export const TURNSTILE_TIMEOUT_MS = 5_000;

// TURNSTILE_ALLOWED_HOSTNAMES is a comma-separated list. An empty list means no hostname check.
function hostnameAllowed(hostname: unknown) {
  const allowed = (process.env["TURNSTILE_ALLOWED_HOSTNAMES"] ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  if (!allowed.length) return true;
  return typeof hostname === "string" && allowed.includes(hostname.toLowerCase());
}

// The visitor's IP is deliberately not sent to Cloudflare for verification.
export async function verifyTurnstile(token: string, secret: string): Promise<boolean> {
  const testSecret = secret === ALWAYS_PASS_TEST_SECRET;
  const testAllowed = testSecret && process.env["ALLOW_TEST_TURNSTILE"] === "true";
  // A Cloudflare env means a deployed Worker, where an always-pass key would remove the human check.
  if (testSecret && !testAllowed && getEdgeEnv() !== undefined) return false;
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });
    if (!response.ok) return false;
    const result = (await response.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };
    if (result.success !== true) return false;
    if (!testSecret && result.action !== TURNSTILE_ACTION_NAME) return false;
    return testAllowed || hostnameAllowed(result.hostname);
  } catch {
    return false;
  }
}
