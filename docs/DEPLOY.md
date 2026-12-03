# Deploying Kripalayam to Cloudflare Workers

## Prerequisites

- Logged in with Wrangler: `bunx wrangler whoami`
- `VITE_TURNSTILE_SITE_KEY` set in `.env.local` (staging test key for `kripalayam-staging`; real Turnstile widget site key for production)

## Staging deploy (`kripalayam-staging`)

1. Build the Cloudflare Worker bundle:
   ```sh
   bun run build
   ```
2. Deploy to Cloudflare Workers:
   ```sh
   bunx wrangler deploy --config .output/server/wrangler.json
   ```
3. Set secrets on the Worker (first time or when rotating keys):
   - `WAVESPEED_API_KEY`
   - `PLAYBACK_SIGNING_SECRET` (random 32+ byte string, unique per environment)
   - `TURNSTILE_SECRET_KEY`
   - `TURNSTILE_ALLOWED_HOSTNAMES` (for example `kripalayam-staging.terry-perangat.workers.dev`)
   - `ALLOW_TEST_TURNSTILE` (`"true"` **only** on staging when using Cloudflare test keys; never set in production)

   Upload via `bunx wrangler secret put <NAME> --config .output/server/wrangler.json`.

## Production deploy (`kripalayam`)

1. Ensure all 13 owner facts in `src/content/legal/owner-facts.ts` are filled and `RELEASE_CHECK=1 bun run test` passes.
2. Put the real production Turnstile site key in `VITE_TURNSTILE_SITE_KEY` and build with the production Worker name:
   ```sh
   CLOUDFLARE_WORKER_NAME=kripalayam VITE_TURNSTILE_SITE_KEY=<REAL_SITE_KEY> bun run build
   ```
3. Deploy:
   ```sh
   bunx wrangler deploy --config .output/server/wrangler.json
   ```
4. Set production secrets (`WAVESPEED_API_KEY`, a fresh `PLAYBACK_SIGNING_SECRET`, real `TURNSTILE_SECRET_KEY`, and `TURNSTILE_ALLOWED_HOSTNAMES=<your-domain>`). Never set `ALLOW_TEST_TURNSTILE` in production.

## Emergency kill switches

To pause AI spending immediately without redeploying code:

```sh
printf "false" | bunx wrangler secret put PRAYER_ENABLED --config .output/server/wrangler.json
printf "false" | bunx wrangler secret put SPEECH_ENABLED --config .output/server/wrangler.json
```

Remove the secret (or set it back to `"true"`) to resume.
