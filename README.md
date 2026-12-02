# Kripalayam — Sanctuary of Grace

A compassionate Christian prayer companion in English and Malayalam. A person describes what they are carrying, and the app writes a short prayer for them, with optional spoken playback. Personal details are removed on the device before anything is sent to an AI provider, and nothing personal is stored.

## Local setup

Requires [Bun](https://bun.sh).

```sh
bun install
cp .env.example .env.local
# Fill in WAVESPEED_API_KEY, PLAYBACK_SIGNING_SECRET and the Turnstile keys in .env.local
bun run dev
```

Open http://localhost:8080.

`PLAYBACK_SIGNING_SECRET` must be a random string of at least 32 bytes, for example from `openssl rand -base64 32`.

## Scripts

| Command          | What it does                                 |
| ---------------- | -------------------------------------------- |
| `bun run dev`    | Local dev server on port 8080                |
| `bun run build`  | Production build for Cloudflare Workers      |
| `bun run test`   | Vitest test suite                            |
| `bun run lint`   | ESLint, including Prettier formatting checks |
| `bun run format` | Format the project with Prettier             |

## Environment variables

| Name                      | Used for                                                                      | Where it is set                                       |
| ------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------- |
| `WAVESPEED_API_KEY`       | Writing prayers (WaveSpeed LLM) and spoken playback (WaveSpeed ElevenLabs v3) | `.env.local` locally; Cloudflare secret in production |
| `PLAYBACK_SIGNING_SECRET` | Signing and verifying playback grants (at least 32 bytes)                     | `.env.local` locally; Cloudflare secret in production |
| `TURNSTILE_SECRET_KEY`    | Verifying the human check before a prayer is written                          | `.env.local` locally; Cloudflare secret in production |
| `VITE_TURNSTILE_SITE_KEY` | Public Turnstile widget key shown in the browser                              | `.env.local` locally; build variable in production    |

Local development can use Cloudflare's Turnstile test keys: site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`. Never use them in production.

Values are never committed. `.env`, `.env.*` and `.dev.vars` are git-ignored; only `.env.example` (names, empty values) is tracked.

## Deployment

The production target is **Cloudflare Workers**. The build writes the Worker bundle to `.output/`, and nitro generates the Wrangler configuration with `nodejs_compat` enabled.

1. Set the secrets in Cloudflare: `bunx wrangler secret put WAVESPEED_API_KEY`, and the same for `PLAYBACK_SIGNING_SECRET` and `TURNSTILE_SECRET_KEY`. `VITE_TURNSTILE_SITE_KEY` is a build variable.
2. Build with `bun run build`.
3. Deploy with `npx nitro deploy --prebuilt`, the command the build prints.

Deployment has not been run yet for this repository. Confirm the Cloudflare account, the worker name and the secrets before the first deploy.

## Privacy

Personal text is de-identified on the device before any AI request. Names and places become placeholders that are restored only in the browser, and phone numbers, emails and links are dropped. The full privacy review, including open questions before release, is in [docs/privacy-release.md](docs/privacy-release.md).

## Scripture licensing

Scripture excerpts come from public-domain and openly licensed editions. Edition-specific attribution and license terms are in [scripts/SCRIPTURE-LICENSE.md](scripts/SCRIPTURE-LICENSE.md).

## Built with

- TanStack Start
- React 19
- TypeScript
- Tailwind CSS
- Vitest
