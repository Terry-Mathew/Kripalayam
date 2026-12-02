// Cloudflare Turnstile server check. The widget alone does not protect anything: every token must be
// verified here, and a token can be used only once. The client sets the action to "prayer", so a token
// made for another form is rejected.
import { TURNSTILE_ACTION_NAME } from "./turnstile-action";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
// Cloudflare's documented always-pass test secret answers without an action, so the action check
// cannot apply to it. It is for local development only and must never be set in production.
const ALWAYS_PASS_TEST_SECRET = "1x0000000000000000000000000000000AA";

// The visitor's IP is deliberately not sent to Cloudflare for verification.
export async function verifyTurnstile(token: string, secret: string): Promise<boolean> {
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  try {
    const response = await fetch(SITEVERIFY_URL, { method: "POST", body: form });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean; action?: string };
    if (result.success !== true) return false;
    return secret === ALWAYS_PASS_TEST_SECRET || result.action === TURNSTILE_ACTION_NAME;
  } catch {
    return false;
  }
}
