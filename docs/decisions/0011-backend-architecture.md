# 0011 — Backend architecture: one Cloudflare Worker, cache only what is public

**Status:** Proposed · 2026-12-02 · confirms [0001](0001-tech-stack.md); the owner approves the uptime target and the deploy approval step

## Question

Kripalayam needs high uptime (target 99.9%), low running cost, CDN caching, and automated testing in CI. Should the backend be Go, Node.js with Express, or a Backend-as-a-Service (BaaS) such as Supabase or Firebase?

## Decision

None of the three. Keep the backend we already have: **TanStack Start server functions in TypeScript, deployed with the React app as one Cloudflare Worker.** Add three things around it:

1. **Strict caching rules.** Cache built files at the edge for a long time. Never cache anything that holds a person's need, a prayer or audio.
2. **An honest uptime target.** Aim for 99.9% on the page loading. The prayer depends on WaveSpeed, so that availability is measured and reported separately rather than promised.
3. **CI and a gated deploy.** Run tests, lint, type check and build on every push. Deploy to staging automatically and to production only after approval.

## What the backend actually does

The comparison only makes sense against the real workload:

| Endpoint                       | Work                                                                     | Time                     | Cacheable?                    |
| ------------------------------ | ------------------------------------------------------------------------ | ------------------------ | ----------------------------- |
| Prayer server function         | Turnstile check, rate limit, one LLM call, validation, at most one retry | ~5–15 s, mostly waiting  | **No.** Personal content      |
| `/api/speech`                  | Verify signed grant, rate limit, one WaveSpeed voice call                | ~10–60 s, mostly waiting | **No.** Personal audio        |
| Page HTML                      | Server render of one route                                               | milliseconds             | Possible (see roadmap step 2) |
| JS, CSS, fonts, Scripture JSON | Built files                                                              | none                     | **Yes**, for a year           |

Nearly all backend time is spent **waiting on WaveSpeed**. There is no database, no accounts and no stored state ([0004](0004-no-database-no-auth.md)). The backend is a thin, stateless gatekeeper that holds the API keys.

## Comparison

| Criterion              | Go service                                                                                                    | Node.js + Express                                                                   | BaaS (Supabase / Firebase)                                                                                     | **Cloudflare Worker (current)**                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Concurrency            | Excellent (goroutines). Wasted here: the work is waiting on one outside API, which any async runtime handles. | Good (event loop) for I/O waits. One process per region unless you add more.        | Handled by the platform, but the custom logic still runs in its edge functions                                 | Each request runs in an isolate. Thousands of concurrent waits; waiting on `fetch` uses no CPU time.                                 |
| Decoupling             | A separate service, a second deploy, CORS, and the prayer rules rewritten in Go                               | Separate service and deploy. Can share TypeScript, but runs apart from the frontend | Strong coupling to a vendor's database, auth and SDK, all of which [0004](0004-no-database-no-auth.md) rejects | Frontend and server functions ship together. Browser-safe rules (validation, de-identification) are shared code, tested once         |
| Long-term maintenance  | Two languages, two toolchains, two test suites, for an app with two endpoints                                 | One language, but a server, OS image or container to patch and monitor              | Little server work, but vendor lock-in and a privacy review of where data flows                                | One repo, one language, one test suite. Cloudflare patches the runtime                                                               |
| Scaling                | Needs a host, a load balancer and autoscaling, in one or a few regions                                        | Same as Go. A cold container or a crashed process means downtime                    | Scales, with paid tiers and per-feature quotas                                                                 | Runs in Cloudflare data centres worldwide, including India. Nothing to provision                                                     |
| Running cost at launch | A VM or container that runs all day: ~$5–20/month minimum, plus a CDN                                         | Same as Go                                                                          | Free tier, then $25+/month, and you pay for a database you don't need                                          | Workers Paid is $5/month. Static file requests are free. AI and voice calls (~$0.15–0.20 per prayer with Listen) dominate either way |
| Privacy fit            | Neutral                                                                                                       | Neutral                                                                             | **Poor.** Built around storing data, and the app promises to store none                                        | **Good.** No storage exists to leak                                                                                                  |

### Why the current Worker wins

- **The deciding factor is the workload, not raw speed.** Go's advantages show up with CPU-heavy work or very high request rates on your own servers. Kripalayam's requests spend 95%+ of their time waiting on WaveSpeed, and WaveSpeed's own rate limits will cap traffic long before a Go or Worker backend would.
- **Shared code is a safety feature.** The prayer rules (no quoted Scripture, no promised cures, placeholders, tradition vocabulary) and de-identification run in TypeScript on both the browser and the server and are covered by one test suite. A Go backend would split them across two languages, and the two copies would drift apart.
- **Fewer moving parts gives better uptime.** A single region server or container is itself a point of failure. A Worker has no long-running process to crash. A failed request is one failed request, and [0006](0006-reliability-and-security.md) turns it into a calm message.
- **A BaaS solves problems we decided not to have.** Its value is the database, auth and storage. We have none of these on purpose.

### Rejected

- **Go service.** Rewrites working, tested code in a second language for a speed gain the workload can't use. Revisit only if a CPU-heavy job appears, such as on-server audio processing.
- **Node.js + Express.** Adds a server to host and patch, and a second deploy, and gives nothing the Worker lacks. ([0001](0001-tech-stack.md) already rejected this.)
- **BaaS.** Conflicts with the no-storage privacy promise and adds vendor lock-in. Revisit with [0004](0004-no-database-no-auth.md)'s triggers (saved prayers, reminders, payments), and then consider Cloudflare D1/KV first, since they live next to the Worker.

## Caching rules (the part that matters most)

The CDN may cache **only content that is the same for every visitor.** Caching a prayer or audio response, even briefly, could show one person's need to another. That would break the core promise of the app.

| Path                                        | `Cache-Control`                                                               | Where it is set                                           |
| ------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------- |
| `/assets/*` (hashed JS, CSS, fonts)         | `public, max-age=31536000, immutable`                                         | Workers Static Assets (served without running the Worker) |
| Scripture JSON, icons, `robots.txt`         | `public, max-age=86400`                                                       | Static assets                                             |
| Page HTML                                   | `public, max-age=0, must-revalidate` now; edge-cached only after step 2 below | `src/server.ts`                                           |
| Server functions (prayer) and `/api/speech` | `no-store` (speech already does this)                                         | Route handlers; add a test for each                       |
| Error pages                                 | `no-store`                                                                    | `src/server.ts`                                           |

A deploy changes the hashed file names, so long caching is safe and needs no purge.

## Uptime target

| What                | Target                | Who carries it                                                                | How we know                                                                                  |
| ------------------- | --------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| The page loads      | 99.9%                 | Cloudflare                                                                    | External uptime check on `/` every 5 minutes (no user data; owner picks the service)         |
| A prayer is written | Best effort, measured | WaveSpeed is the single point of failure ([0010](0010-wavespeed-provider.md)) | Count of `unavailable` outcomes per day from content-free diagnostics, if the owner approves |
| Listen works        | Best effort           | WaveSpeed voice (known slow and occasionally 502 for long Malayalam)          | Same                                                                                         |

A 99.9% promise for prayers would be dishonest while one provider sits in the path. When the provider fails, the app shows a calm "unavailable" message ([0006](0006-reliability-and-security.md)), which is the correct behaviour. A second provider is still rejected for the privacy and eval reasons given in 0006.

## Implementation roadmap

Each step is small and independently shippable. Card IDs refer to `docs/KANBAN.md`.

1. **Static asset delivery** (~30 min)
   - Confirm `bun run build` puts hashed files under `.output/public/assets/` and that nitro's `cloudflare-module` output serves them through Workers Static Assets.
   - Self-host fonts (`H-4`) so no page load depends on a third-party CDN.
2. **Edge caching for the page HTML** (~1 h, optional)
   - Check whether the home route can be prerendered by TanStack Start. If it can, the page becomes a static asset and the Worker runs only for the two dynamic endpoints.
   - If it can't, leave HTML uncached. A Worker render costs milliseconds.
3. **Cache headers and tests** (~45 min)
   - Apply the table above. Add tests that fail if the prayer function or `/api/speech` ever returns anything other than `no-store`.
   - Fold these into the security headers card (`H-2`).
4. **API deployment** (~1.5 h, after `D-1`)
   - Use the Workers Paid plan ($5/month). The free plan's per-request CPU limit is too tight for React server rendering plus validation.
   - Staging Worker first (`D-3`), then production (`L-2`). Store secrets with `wrangler secret put`, never in the repo or in CI logs.
   - Set unique rate-limit namespace IDs (`D-2`) and WAF rules (`D-5`): POST only on dynamic routes, and a body-size cap.
   - Keep kill switches (`H-5`) to turn off prayer writing or voice without a redeploy.
5. **CI pipeline** (~45 min, `E-1`)
   - `.github/workflows/ci.yml` on every push and PR: `bun install --frozen-lockfile`, `bun run test`, `bun run lint`, `bun run build`, and `tsc --noEmit` once `F-9` is fixed.
   - CI never calls WaveSpeed or Turnstile for real. The tests already mock them, and real calls would cost money and send text to a third party.
   - Enable Dependabot security updates.
6. **CD pipeline** (~45 min)
   - Merge to `main` → deploy to staging automatically with `wrangler deploy` (scoped `CLOUDFLARE_API_TOKEN` in a GitHub environment).
   - Production deploy runs from the same build after one manual approval in a protected `production` environment.
   - Rollback: `wrangler rollback` to the previous version. Write it into `docs/DEPLOY.md`.
7. **Monitoring** (~30 min, owner approval needed)
   - External uptime check on `/` only. Do not check the prayer endpoint, because that would spend AI credits.
   - Cloudflare Workers Logs only after confirming they can't capture request bodies ([0006](0006-reliability-and-security.md) rule 4).

## Revisit when

- Traffic regularly hits WaveSpeed's rate limits, or about 50,000 monthly users (same trigger as 0001).
- A CPU-heavy server task appears.
- Saved prayers, reminders or payments are approved ([0004](0004-no-database-no-auth.md)).
