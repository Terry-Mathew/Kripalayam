# 0006 — Reliability and security hardening

**Status:** Accepted · 2026-12-02

## Goal

No request ever shows a blank screen, a stack trace, or hangs forever. Every failure ends in a calm, translated message.

## Findings from the 2026-12-02 code review

| Finding                                                                                        | Risk                                                                | Card  |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----- |
| No timeout on the OpenAI call (`writePrayer` is called without an abort signal)                | A slow provider leaves the user waiting with a spinner indefinitely | `H-1` |
| No timeout on the ElevenLabs `fetch` in `src/routes/api/speech.ts`                             | Same, for Listen                                                    | `H-1` |
| No timeout on the Turnstile verification `fetch`                                               | A slow Cloudflare check blocks every prayer                         | `H-1` |
| No security headers (CSP, HSTS, frame-ancestors, nosniff, Referrer-Policy, Permissions-Policy) | Clickjacking, injected scripts, leaked referrers                    | `H-2` |
| Fonts load from Google on every page view                                                      | Visitor IPs go to Google; CSP must allow a third-party origin       | `H-4` |
| The player has no message for 429 (busy)                                                       | User sees a generic failure                                         | `H-3` |
| Submitting before the Turnstile widget loads shows "unavailable"                               | Confusing message on slow phones                                    | `H-3` |
| No CI                                                                                          | A broken commit can reach `main`                                    | `E-1` |
| No browser end-to-end tests                                                                    | UI regressions go unnoticed                                         | `E-3` |
| About 20 unused UI dependencies (recharts, embla, cmdk…)                                       | Larger bundle, more supply-chain surface                            | `F-2` |

## Decisions

1. **Timeouts everywhere.** OpenAI 25 s per attempt (the correction retry gets its own budget; total under 55 s), ElevenLabs 20 s to first byte, Turnstile 5 s. Use `AbortSignal.timeout`. A timeout maps to the existing `unavailable` state.
2. **Security headers** set in `src/server.ts` on every response:
   - `Content-Security-Policy`: `default-src 'self'`; scripts from `'self'` and `https://challenges.cloudflare.com`; frames from `https://challenges.cloudflare.com` only; `connect-src 'self'`; `media-src 'self' blob:`; `frame-ancestors 'none'`; `object-src 'none'`; `base-uri 'self'`. Ship it in report-only mode on staging first.
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains`
   - `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
3. **Self-host fonts** (DM Sans, Lora, Noto Sans Malayalam) from `public/fonts`, subset to the needed weights.
4. **Errors stay content-free.** Keep the existing rule: diagnostics are fixed strings. Enable Cloudflare Workers Logs only after confirming they cannot capture request bodies, and never log the need, the prayer, or IPs.
5. **Every user-visible failure has a translated message** for these states: `crisis`, `unsafe`, `unavailable`, `busy`, `credits`, `expired`, `timeout`, `offline`.
6. **Quality gate before every commit:** `bun run test`, `bun run lint`, `bun run build` (already in `AGENTS.md`), plus CI on every push and PR.
7. **Dependency hygiene:** remove unused packages; enable Dependabot security updates.

## Not doing (and why)

- **Retry loops on provider errors.** A retry doubles cost during an outage. The app makes one correction attempt for validation failures only, which stays.
- **A second AI provider as fallback.** Doubles the privacy review and the eval work. Revisit if OpenAI outages become frequent.
