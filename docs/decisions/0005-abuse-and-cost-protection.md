# 0005 — Abuse and cost protection

**Status:** Accepted · 2026-12-02

## Threat

Each prayer costs one OpenAI call, and each Listen costs up to two ElevenLabs calls. A script hammering the endpoints could empty both accounts in hours.

## Layers (each one catches what the previous one misses)

| #   | Layer                                                                                                   | Stops                                                     | State                                                                        |
| --- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1   | Turnstile token, single-use, per prayer                                                                 | Scripts and bots                                          | Done                                                                         |
| 2   | Per-visitor rate limit: 5 prayers/min, 20 speech calls/min                                              | One person or IP hammering                                | Done (namespace IDs must be unique in the account before deploy, card `D-2`) |
| 3   | Speech needs a server-signed grant that expires in 30 min                                               | Using the voice endpoint as a free text-to-speech service | Done                                                                         |
| 4   | Input limits: need 3–2,000 chars; spoken text ≤ 3,000 chars                                             | Huge prompts                                              | Done                                                                         |
| 5   | Hard monthly budget on the OpenAI project and ElevenLabs plan                                           | Everything above failing at once                          | To do (card `D-4`)                                                           |
| 6   | Kill switch: `PRAYER_ENABLED` / `SPEECH_ENABLED` environment variables                                  | An incident at 2 a.m.                                     | To do (card `H-5`)                                                           |
| 7   | Cloudflare WAF rule: block non-POST and oversize bodies on the server-function and `/api/speech` routes | Floods before they reach code                             | To do (card `D-5`)                                                           |

## Rules

- **The helpline line never depends on the server.** The device detects self-harm or danger words and shows the 112 / Tele-MANAS 14416 line even if the prayer request is rate-limited or fails. (Owner decision 2026-12-02: the prayer is always written; the line is added, never a replacement.)
- **Fail closed in production.** If the rate-limit binding is missing on a deployed Worker, refuse the request. Local dev skips it.
- **No IPs in logs.** The IP is used only as the rate-limit key and never written anywhere.
- **Friendly limits.** A limited user sees "Many people are praying right now, please try again in a minute", never an error code. The player still lacks a 429 message (card `H-3`).

## Why not accounts

See [0004](0004-no-database-no-auth.md). Layers 1–7 give the protection accounts would, without collecting anything.
