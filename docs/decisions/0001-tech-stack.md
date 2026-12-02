# 0001 — Tech stack: TanStack Start on Cloudflare Workers

**Status:** Accepted · 2026-12-02

## Decision

Keep the stack the app already runs on. Do not rewrite.

| Layer           | Choice                                                    | Plain-language role                                                      |
| --------------- | --------------------------------------------------------- | ------------------------------------------------------------------------ |
| Language        | TypeScript                                                | One language for browser and server; the compiler catches mistakes early |
| Framework       | TanStack Start + React 19                                 | Pages, plus small server functions that hold the API keys                |
| Styling / UI    | Tailwind CSS 4 + shadcn/ui                                | Consistent look, accessible building blocks                              |
| Hosting         | Cloudflare Workers                                        | Runs the server in data centres close to users, including in India       |
| Prayer writing  | OpenAI Responses API (`gpt-6-luna`) via the Vercel AI SDK | Writes the prayer as structured output that the server validates         |
| Voice           | ElevenLabs (owner's account and chosen voice)             | Reads the prayer aloud                                                   |
| Bot check       | Cloudflare Turnstile                                      | Stops scripts from spending AI credits                                   |
| Rate limits     | Cloudflare Rate Limiting bindings                         | Caps requests per visitor                                                |
| Scripture       | Static JSON files in the repo                             | See [0002](0002-no-rag.md)                                               |
| Tests           | Vitest + Testing Library; Playwright for browser tests    | Prove behaviour before every commit                                      |
| Package manager | Bun                                                       | Installs and runs scripts                                                |
| CI              | GitHub Actions                                            | Runs tests, lint and build on every push                                 |

## Why

- **It already works.** Prayer generation, de-identification, validation, crisis checks, voice, Turnstile and rate limits exist and have 81 passing tests. A rewrite would throw that away for no user benefit.
- **One deployable unit.** The browser app and the server functions ship together to one Worker. There is no separate backend to run, patch or scale.
- **Cost.** The Workers free tier covers 100,000 requests a day. AI and voice calls are the real cost; they are capped in [0005](0005-abuse-and-cost-protection.md).
- **No servers to crash.** Workers start per request and Cloudflare restarts them. An app "crash" here means one failed request, not a downed server. [0006](0006-reliability-and-security.md) makes sure a failed request always shows a calm message.
- **Secrets stay server-side.** API keys exist only in Worker secrets and are read in server functions.

## Rejected

- **Next.js on Vercel.** Comparable, but a migration costs weeks and gains nothing here.
- **A separate backend (Express, FastAPI, Rails).** Adds a second deploy, CORS, and hosting cost for an app with two endpoints.
- **Native mobile apps first.** The web app works on phones. Wrap it later (PWA or Expo) once people actually use it.
- **Self-hosted or open models for prayer writing.** Malayalam quality is the deciding factor, and hosting a model costs far more than API calls at this scale.

## Revisit when

- Monthly active users exceed about 50,000, or
- Accounts, history or payments are needed (see [0004](0004-no-database-no-auth.md)), or
- Malayalam prayer quality from OpenAI falls below the eval bar (Kanban card `Q-1`). Then compare other providers on the same eval set.
