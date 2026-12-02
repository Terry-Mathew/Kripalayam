# Kripalayam — project guide

**Start with `docs/HANDOVER.md`**: current state, next work, open owner decisions, and how agents (Claude, Gemini, others) coordinate. Live tasks are on `docs/KANBAN.md`.

## Communication with the owner

The owner is not from a software developer background. Apply these rules to every reply unless the owner asks for raw technical detail:

1. **Use ASD-STE100 Simplified Technical English** for all technical topics:
   - Write short sentences (maximum 20 words for instructions, 25 words for explanations).
   - Use active voice ("The server checks the request", not "The request is checked by the server").
   - Put one idea in each sentence.
   - Use plain, common words. Replace developer jargon with simple words (for example, write "online host" instead of "serverless edge isolate", and "database" instead of "relational persistence layer"). If you must name a technical term, explain it in one short phrase right next to it.
2. **Use the `i-have-adhd` output structure** (installed in `.agents/skills/i-have-adhd/SKILL.md`, active until the owner says `stop adhd mode` or `normal mode`):
   - Start with the answer or the next action. Do not write greetings, filler, or closing pleasantries.
   - Number multi-step tasks, with one clear action per step.
   - Keep each visible list to at most 5 items.
   - State current progress each turn (for example, "Step 2 of 4 done").
   - Give concrete time estimates (minutes, hours, or days), never vague words like "a bit".
   - End with **one** clear next action the owner can do in under 2 minutes.

## Stack

- TanStack Start (file-based routes in `src/routes/`, server functions, `src/server.ts` SSR error wrapper)
- React 19, TypeScript, Tailwind CSS 4, shadcn/ui components in `src/components/ui/`
- Vitest with jsdom and Testing Library
- Production target: Cloudflare Workers, built with nitro (`preset: cloudflare-module`)

## Commands

- `bun install`
- `bun run dev` — local dev server (port 8080)
- `bun run test` — Vitest suite
- `bun run lint` — ESLint with Prettier checks (`.prettierrc`)
- `bun run format` — Prettier write
- `bun run build` — production build for Cloudflare Workers

## Environment variables

Names only. Values live in `.env.local` (local) or Cloudflare secrets (production). `.env` files must never be committed; `.env.example` lists the names with empty values.

- `WAVESPEED_API_KEY` — one key for prayer generation through WaveSpeed's OpenAI-compatible LLM endpoint (`src/lib/ai-provider.server.ts`, `src/lib/prayer.server.ts`) and for speech through WaveSpeed's ElevenLabs v3 (`src/lib/speech.server.ts`, `src/routes/api/speech.ts`). See `docs/decisions/0010-wavespeed-provider.md`.
- `PLAYBACK_SIGNING_SECRET` — signs and verifies playback grants; random, at least 32 bytes; separate from the API key
- `TURNSTILE_SECRET_KEY` — server-side verification of the human-check token before a prayer is written (`src/lib/turnstile.server.ts`)
- `VITE_TURNSTILE_SITE_KEY` — public widget key, read by the browser (`src/components/turnstile.tsx`). It is not a secret, but it must match the secret's widget.
- `TURNSTILE_ALLOWED_HOSTNAMES` — optional comma-separated hostnames accepted from Turnstile verification
- `ALLOW_TEST_TURNSTILE` — set to `"true"` only on a staging Worker when testing with Cloudflare's test keys (production Workers refuse test keys by default)
- `PRAYER_ENABLED` — optional kill switch (default on; set to `"false"` to stop prayer spending while keeping local unsafe/crisis checks active)
- `SPEECH_ENABLED` — optional kill switch (default on; set to `"false"` to stop voice spending)

Local development can use Cloudflare's test keys: site key `1x00000000000000000000AA` and secret `1x0000000000000000000000000000000AA`. Those always pass and must never be used in production.

Rate limits use Cloudflare bindings `PRAYER_RATE_LIMIT` and `SPEECH_RATE_LIMIT`, defined in `vite.config.ts` and written to the Worker config at build time. Without Cloudflare (local dev) they are skipped; in a deployed Worker a missing binding fails closed.

Never log, return, or embed any of these values.

## Hard rules

- Never log prayer text or de-identified need text, including in errors, tests, and fixtures.
- Never persist the need: it stays in transient React state. Device storage holds only language and tradition preferences.
- No analytics or telemetry without the owner's approval.
- Do not loosen the prayer safety rules: no quoted Scripture in generated prayers, no promised cures or outcomes, and the prayer is always written: self-harm or danger language adds one quiet helpline line (112, Tele-MANAS 14416) under the prayer and never replaces it (owner decision 2026-12-02; Kripalayam is a prayer app, not a crisis service). Prayer wording and safety logic change only with the owner's approval.
- Tests must pass before a commit (`bun run test`, `bun run lint`, `bun run build`).

## Project architecture

- Keep prayer session content in transient React state only; device storage is reserved for language and tradition preferences so sensitive needs cannot become history.
- Personal text reaches AI services only after on-device de-identification (names/places become placeholders restored only in the browser, contacts dropped); speech receives a placeholder-free spoken version signed by the server, whose only brackets are allowlisted voice-direction tags, sent directly to the owner's ElevenLabs account because the chosen voice comes from that account. Transcription and Scripture approval stay behind closed release gates because recordings cannot be de-identified on the device and review is pending.
- Generated prayers pass deterministic validation (length, citations, quotations, promises, placeholders, tradition vocabulary) with at most one correction; failures show an unavailable state rather than unchecked text.
- Separate browser-safe prayer rules and bilingual sample content from the prayer interface so domain safeguards can be tested without rendering or network access.
- Application-owned error reporting emits fixed content-free diagnostics only; unknown messages, stacks, causes, context, and URLs can contain sensitive session data.
- Keep sourced Scripture excerpts and provenance in a browser-safe static corpus, separate from approval status; source integrity is not pastoral approval and unavailable editions must never silently fall back.
