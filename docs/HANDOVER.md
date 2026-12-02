# Handover — read this first

For any agent (Claude, Gemini, or another harness) or person picking up Kripalayam. Last updated **2026-12-02** by Claude (Claude Code session on branch `remove-lovable`).

Read in this order: this file → `AGENTS.md` (hard rules) → `docs/KANBAN.md` (live task board) → `docs/PLAN.md` (plan and phases) → `docs/decisions/` (why things are the way they are).

---

## 1. What the app is

A Christian prayer app in English and Malayalam.

- A person writes what they are carrying (an exam, illness, a relationship, grief, anything) and picks a language and a Bible tradition.
- The app writes a short prayer in the voice of a pastor or priest praying for them, shows a sourced Bible verse beside it, and can read the prayer aloud.
- It is a prayer app, not a counselling or crisis service.

Positioning, from the owner: _"A quiet place for faith, relationships and life's important moments."_

## 2. State right now

**Release 1 (personal prayer + Listen) works end to end locally in both languages**, checked in a real browser on 2026-12-02. It is not deployed anywhere yet.

| Area             | State                                                                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prayer writing   | Works. WaveSpeed LLM endpoint, model `openai/gpt-6.2-sol`, Responses API, structured output, deterministic validation with one correction attempt              |
| Voice (Listen)   | Works. WaveSpeed `elevenlabs/eleven-v4`, owner's voice `9vXHtvwThRIkqqC4GqoK`. A full Malayalam prayer takes ~30 s to start (card `Q-5`)                       |
| Privacy          | Names, places and contacts are replaced on the device before sending. Nothing is stored. Device storage holds only language and tradition                      |
| Safety           | The prayer is always written. Self-harm or danger words add one quiet 112 / Tele-MANAS 14416 line. Curses, stopping treatment and guaranteed cures are refused |
| Scripture        | 70 static passages: 35 World English Bible + 35 Malayalam IRV, hashed from publisher files, all `reviewStatus: pending`                                        |
| Abuse protection | Cloudflare Turnstile (prod guard + 5 s timeout) + per-visitor rate limits (IPv6 `/64`, fixed built-Worker `env` reading) + 10-min 2-use playback guard + kill switches |
| Tests            | 276 passing (1 release-gate skipped) across 23 files (`bun run test`); `tsc --noEmit` 0 errors; lint 0 errors / 6 warnings; build passes |
| Deploy           | Not done. Cloudflare Workers build exists (`bun run build`)                                                                                                    |

**Cost per prayer** (measured): writing ~$0.007; voice ~$0.06–0.07 with v4 if Listen is pressed. About ₹6–7 total.

## 3. Changes made on this branch (newest first)

| Commit               | Change                                                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `c2f4efe`            | Board: v4 Turbo tracked as a later option (`F-11`)                                                                                              |
| `3827f3c`            | Voice model → ElevenLabs v4 (same voice); 2.5× cheaper than v3                                                                                  |
| `06a1f59`            | Voice choice and measured cost per prayer recorded in ADR 0010                                                                                  |
| `d01bcf9`            | Scripts: `measure-prayer-cost.ts`, `voice-samples.ts`                                                                                           |
| `69d7804`            | Light crisis handling (prayer always written + quiet helpline line); Malayalam voice timeout 25 s → 60 s                                        |
| `3fc4b10`            | Fixed: Pray for me never worked locally (Turnstile test key returns no action). Verified WaveSpeed task deletion. Privacy wording corrected     |
| `a3475aa`            | Switched prayer writing and voice to WaveSpeed (one key). Model comparison chose `gpt-6.2-sol`. Silenced AI SDK error logging (it leaked needs) |
| `e22a5b7`            | WaveSpeed env, probe script, ADR 0010                                                                                                           |
| `cbc9d0e`            | Releases 2 and 3 planned from owner notes (ADR 0008, 0009)                                                                                      |
| `91b79a7`            | Plan, ADRs 0001–0007, Kanban board                                                                                                              |
| `35006a0`, `5860171` | Turnstile + rate limits on prayer and speech                                                                                                    |
| `50c70f7`            | Removed the Lovable platform: direct providers, Cloudflare build, docs                                                                          |

The handover commit also adds ADR 0011 (backend architecture), written by another session. It is **Proposed**.

## 4. Run it

```sh
bun install
cp .env.example .env.local   # then fill in values (see below)
bun run dev                  # http://localhost:8080
```

`.env.local` needs `WAVESPEED_API_KEY`, `PLAYBACK_SIGNING_SECRET` (`openssl rand -base64 32`), and for local use Cloudflare's Turnstile test keys (`AGENTS.md` lists them). Never commit `.env*` files, and never print key values.

In the app: **choose a Bible tradition first**, otherwise Pray for me only shows a small notice.

Useful scripts (all use invented text and print metrics only):

| Script                                 | What it does                                                         |
| -------------------------------------- | -------------------------------------------------------------------- |
| `bun scripts/probe-wavespeed.ts`       | Checks the key: GPT models, JSON output, voice EN + ML               |
| `bun scripts/compare-models.ts [m]`    | Runs the real prayer pipeline on 8 invented needs per model          |
| `bun scripts/measure-prayer-cost.ts`   | Token use and $ per prayer                                           |
| `bun scripts/voice-samples.ts DIR`     | Voice samples for listening (DIR is git-ignored if `voice-samples/`) |
| `bun scripts/verify-voice-deletion.ts` | Shows WaveSpeed deletes the task record but keeps the file ~7 days   |

## 5. Next work, in order

Full task lists with "Done when" checks are on `docs/KANBAN.md`. **Claim a card before starting** (see §8).

1. Fill in the 13 owner facts in `src/content/legal/owner-facts.ts` (removes `noindex` and `[OWNER TO CONFIRM]` banners on `/privacy`, `/terms`, `/scripture`).
2. `D-3` Deploy staging Worker on Cloudflare (Wrangler is already logged in as `Terry.perangat@gmail.com's Account`), then enforce CSP (`H-2`).
3. `F-12` Durable Object for global playback grant tracking + daily spend cap.
4. `F-13` Pre-generate the 70 static Scripture MP3s (`scripts/generate-scripture-audio.ts --run`) and serve them statically.
5. Native Malayalam review of Home, new error notices, and legal summaries + pastoral reviewer (`P-3`).

## 6. Decisions waiting on the owner

Do not build these until the owner answers. Each is a card under "Waiting on owner" on the board.

| Card                | Question                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `C-0`               | Approve the 10 prayer categories (adds exams, relationships, travel/accidents) — ADR 0007     |
| `C-4`               | Bible verses for Catholic users (today they see none) — ADR 0003, option A recommended        |
| `S-0`               | Approve release split and cut list — ADR 0008                                                 |
| `S-1`               | Malayalam as the default language?                                                            |
| ADR 0011            | Approve the backend architecture, uptime target and gated deploy                              |
| `D-1`, `D-4`, `D-8` | Cloudflare account, spending caps, WaveSpeed Silver tier (Bronze allows only 2 tasks at once) |
| `P-3`               | Find a pastoral reviewer (longest wait; start early)                                          |
| Neon                | See §7                                                                                        |

## 7. Database: the owner is considering Neon

Today there is **no database on purpose** (ADR 0004: nothing personal is stored, so nothing can leak). ADR 0011 suggests Cloudflare D1/KV first _if_ storage is ever needed.

The owner is now thinking about **Neon** (serverless Postgres). Notes for whoever picks this up:

- **First decide what would be stored.** Nothing in Release 1 needs a database. Likely first uses: Release 2 programme content or saved progress (with consent), Release 3 article metadata, later accounts and membership (ADR 0008 "Later").
- **Neon fits well when that day comes.** It works from Cloudflare Workers (`@neondatabase/serverless` over HTTP, or Cloudflare Hyperdrive). It is real Postgres, unlike KV. Branch-per-PR databases suit several agents working in parallel. Neon Auth exists if accounts arrive.
- **Hard rule still applies:** never store the need, the prayer text, or audio. A database changes the privacy promise, so it needs a new ADR that replaces 0004, written _before_ any schema.
- **Suggested next step:** the owner names the first feature that needs storage. Then someone writes `docs/decisions/0012-database.md` (Neon vs D1, what is stored, retention, who can read it) for approval.

## 8. Working together (Claude, Gemini, others)

- **One card per agent at a time.** Move it to "In progress" on `docs/KANBAN.md` with your name and the date, and commit that before starting, so others see it.
- **Commit only your own files.** Check `git status` before `git add`. Use explicit paths, never `git add -A` or `git add docs`. Another agent's uncommitted work may be in the tree. This already happened once.
- **Green before every commit:** `bun run test`, `bun run lint`, `bun run build`. Prettier may reformat files you didn't touch; don't commit those.
- **Decisions go in `docs/decisions/` as a new ADR.** Never edit an Accepted one; replace it with a new record.
- **Anything out of scope goes in Kanban "Fix later"** with one line of why.
- **Before ending a session,** update §2, §3 and §5 of this file and the board.
- Prayer wording, safety rules and privacy wording change **only with the owner's approval** (`AGENTS.md`).

## 9. Gotchas learned the hard way

- **Never let anything log the need or the prayer.** The AI SDK's default `onError` prints the whole failed request. `writePrayer` passes `onError: () => {}`, and `src/test/prayer-provider.test.ts` guards it. Keep it.
- **Use WaveSpeed's Responses endpoint** for prayers. On the Chat Completions endpoint, Gemini 3.8 failed every request and Claude models timed out. Anthropic models are not served on Responses.
- **Cloudflare's Turnstile test secret returns no `action`**, so `verifyTurnstile` accepts it without the action check. The real secret still enforces `action === "prayer"`.
- **Malayalam voice is slow:** ~30 s for a full prayer. The server timeout is 60 s; WaveSpeed's sync mode allows ~110 s.
- **WaveSpeed deletion** wipes the task record but the audio file stays reachable at its private URL for up to 7 days. The app never sends that URL to the browser. The privacy text says this.
- **`tsc --noEmit` shows 9 errors that already existed** (`F-9`); build and tests pass. Don't count them as yours.
- **No real calls in tests or CI.** WaveSpeed and Turnstile are mocked; real calls cost money and send text to a third party.
- The GitHub repo `Terry-Mathew/Kripalayam` is **public**. Never commit keys, real needs, or generated prayers.
