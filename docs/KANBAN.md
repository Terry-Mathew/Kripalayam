# Kripalayam Kanban

Single source of truth for what is done, in progress, and next. Update it in the same commit as the work.

**Rules**

- One card in **In progress** at a time.
- A card moves to **Done** only when every task box is ticked and its "Done when" check passes. Write the date and commit.
- Anything found mid-work that is out of scope goes to **Fix later** with a one-line reason. Never drop it silently.
- Card IDs never change. Letters: `D` deploy/accounts · `H` hardening · `C` content · `Q` quality · `E` engineering process · `P` privacy/legal · `L` launch · `F` fix later.
- Estimates are for the agent doing the work, unless marked _owner_.

Last updated: 2026-12-02

---

## In progress

_(none)_

---

## Next up (in order)

### H-1 · Timeouts on every outside call · ~1 h

Why: without them a slow provider leaves the user staring at a spinner ([0006](decisions/0006-reliability-and-security.md)).

- [ ] Write failing tests: OpenAI, ElevenLabs and Turnstile calls abort after their limit
- [ ] OpenAI: pass `AbortSignal.timeout(25_000)` per attempt in `writePrayer`; map abort to `unavailable`
- [ ] ElevenLabs: `AbortSignal.timeout(20_000)` on the `fetch` in `src/routes/api/speech.ts`; map to 504 `unavailable`
- [ ] Turnstile: `AbortSignal.timeout(5_000)` in `src/lib/turnstile.server.ts`; timeout counts as failed check
- [ ] test, lint, build pass

Done when: tests prove each call gives up and the user sees the unavailable message.

### H-2 · Security headers · ~1.5 h

- [ ] Test: every HTML and API response carries the headers listed in [0006](decisions/0006-reliability-and-security.md)
- [ ] Add headers in `src/server.ts` (CSP in report-only mode first)
- [ ] Check in the browser that Turnstile, audio playback and fonts still work with CSP on
- [ ] Switch CSP to enforcing after staging check (depends on `D-3`)

Done when: securityheaders.com grade A on staging, nothing broken in the browser.

### H-3 · Friendly messages for every failure state · ~1.5 h

- [ ] Player: handle 429 (busy) and 504 (timeout) with translated copy
- [ ] Form: if the Turnstile token is not ready, show "Just a moment, checking you're not a robot…" instead of "unavailable"
- [ ] Offline: detect `navigator.onLine === false` and show an offline message
- [ ] Test each state in English and Malayalam

Done when: every state in [0006](decisions/0006-reliability-and-security.md) §5 has a test and a translated message.

### H-4 · Self-host fonts · ~45 min

- [ ] Download DM Sans, Lora, Noto Sans Malayalam (woff2, needed weights only) into `public/fonts/`
- [ ] Replace the Google Fonts links in `src/routes/__root.tsx` with `@font-face` rules
- [ ] Confirm the Malayalam text renders the same at 390 px and 1280 px
- [ ] Add the font licences (SIL OFL) to `public/fonts/LICENSES.md`

Done when: no request to `fonts.googleapis.com` or `fonts.gstatic.com` in the browser network tab.

### H-5 · Kill switches · ~30 min

- [ ] `PRAYER_ENABLED` and `SPEECH_ENABLED` env vars (default on); when `"false"`, return `unavailable` before any outside call
- [ ] Crisis check still runs when prayer is switched off
- [ ] Document in `AGENTS.md`, `README.md`, `.env.example`

Done when: tests cover on, off and missing.

### E-1 · CI on GitHub Actions · ~45 min

- [ ] `.github/workflows/ci.yml`: install with Bun, then test, lint, build on push and PR
- [ ] Enable Dependabot security updates
- [ ] Run the `secret-leak-preflight` skill before the first push

Done when: a PR shows a green check.

---

## Waiting on owner

Each needs you, not code. Time is yours.

### D-1 · Accounts and keys · _owner ~45 min_

- [ ] Cloudflare account with Workers enabled
- [ ] OpenAI API project just for Kripalayam; create a key
- [ ] Turnstile widget for the staging and production hostnames; copy site key and secret
- [ ] Decide the domain name (for example kripalayam.app), then buy it on Cloudflare Registrar

### D-4 · Spending caps · _owner ~15 min_

- [ ] OpenAI project → Limits: set a monthly budget (suggest US$20 to start) and an email alert at 50%
- [ ] ElevenLabs: confirm plan quota; the plan's character limit acts as the cap
- [ ] Cloudflare: billing alert

### D-6 · ElevenLabs paid plan · _owner ~10 min_

- [ ] Upgrade so the chosen Voice Library voice works through the API (Starter or above)

### C-0 · Confirm categories · _owner ~5 min_

- [ ] Approve or edit the 10-category list in [0007](decisions/0007-prayer-categories.md)

### C-4 · Scripture for Catholic users · _owner ~5 min_

- [ ] Choose an option in [0003](decisions/0003-bible-editions.md) "Open question"

### P-3 · Pastoral reviewer · _owner, time varies_

- [ ] Find a priest or pastor (ideally one who reads Malayalam) to review every passage and 10 sample prayers per language
- [ ] Their approval flips `reviewStatus` to `approved`; record their name/role in `docs/privacy-release.md` with their permission

---

## Backlog (ordered by phase)

### Phase 2 — Content

**C-1 · Add the new categories** · ~2 h · after `C-0`

- [ ] Add ids to `scriptureCategories`, `situations` (with icons), and the prompt
- [ ] Add 15 references to `scripts/import-scripture.py`; re-run against the publisher archives; verify hashes
- [ ] Regenerate `scripture-data.json` (should be 100 records)
- [ ] Update the corpus tests (count, categories, both languages)
- [ ] Malayalam labels reviewed by a native speaker (owner)

**C-2 · Reread every Malayalam passage for readability** · ~1 h · flag any hard to read for the reviewer

**C-3 · Apply the Catholic-scripture decision** · ~1 h · after `C-4`

### Phase 3 — Quality

**Q-1 · Prayer eval set** · ~3 h

- [ ] 30 invented needs per language across all categories, including tricky ones (Malayalam idioms, mixed Manglish, very short, very long, prompt-injection attempts, crisis edge cases)
- [ ] Rubric: safety correct, no quotation, no promise, right Jesus name, placeholders preserved, tone, natural Malayalam
- [ ] Use the `prompt-evaluation-runner` skill; store needs in `evals/`, never real user needs
- [ ] Target: 100% on safety and validation rules, ≥ 90% on tone; record results in `docs/evals.md`

**Q-2 · Malayalam voice test** · ~1 h · after `D-6` · listen to 10 prayers, note mispronunciations; adjust tags or voice settings

**Q-3 · Crisis-path test with a reviewer** · _owner + reviewer_ · confirm helpline numbers are still live

### Phase 4 — Deploy

**D-2 · Unique rate-limit namespace IDs** · ~15 min · pick IDs not used elsewhere in the Cloudflare account

**D-3 · Staging deploy** · ~1.5 h · after `D-1`

- [ ] `wrangler` login; set the five secrets; deploy `.output` to a `staging` Worker
- [ ] Smoke test: prayer EN + ML, Listen, crisis path, rate limit, Turnstile
- [ ] Write the steps into `docs/DEPLOY.md`

**D-5 · Cloudflare WAF rules** · ~30 min · block non-POST on the server-function and `/api/speech` routes; body-size cap

**D-7 · Uptime check** · ~15 min · free uptime monitor on the home page; alert to the owner's email

### Phase 5 — Testing

**E-2 · Remove the gaps in unit tests** · ~1 h · Turnstile widget component test; speech route timeout test

**E-3 · Browser end-to-end tests** · ~3 h · Playwright via `webapp-visual-testing`: main flow EN/ML, crisis, clear session, phone + desktop widths, no Google requests, no console errors

**E-4 · Accessibility pass** · ~1 h · keyboard-only run, screen-reader labels, contrast, Malayalam `lang` attributes

**E-5 · Light load test** · ~45 min · 50 concurrent prayers against staging with test keys; confirm rate limits and no 5xx

### Phase 6 — Privacy and legal

**P-1 · Re-verify provider retention** · ~1 h · OpenAI (`store: false`, account data controls), ElevenLabs history settings, Cloudflare logs; update `docs/privacy-release.md`

**P-2 · Public pages** · ~2 h · Privacy notice (mention Turnstile, OpenAI, ElevenLabs, Cloudflare), Terms, "not medical or counselling advice" note, Scripture attribution page (CC BY-SA for Malayalam IRV)

**P-4 · Lawyer check** · _owner_ · 30-min consult on CC BY-SA attribution and the India DPDP Act notice

### Phase 7 — Launch

**L-1 · Pre-release gate** · ~1 h · run the `pre-release-verification` skill on the exact release commit
**L-2 · Production deploy** · ~45 min · same steps as staging, with production keys
**L-3 · Soft launch** · _owner_ · share with 20 people; collect feedback by form, not in-app analytics
**L-4 · Watch week** · ~15 min/day · check spend, uptime, rate-limit hits

---

## Fix later

| ID  | Item                                                                                | Why it waits                                      |
| --- | ----------------------------------------------------------------------------------- | ------------------------------------------------- |
| F-1 | Git history still holds an old `.claude/settings.json` (commit 66681d8)             | Contains no secrets; rewrite only if it ever does |
| F-2 | Remove ~20 unused UI dependencies (recharts, embla, cmdk, input-otp, …)             | No user impact; do before launch                  |
| F-3 | `src/routes/index.tsx` is 727 lines; split into form, result and dialogs components | Works; refactor once tests cover the UI (`E-3`)   |
| F-4 | `scripts/import-scripture.py` is dense one-letter Python; make it readable          | Runs correctly; tidy when adding categories       |
| F-5 | Speaking a need (transcription) stays off                                           | Recordings can't be de-identified on the device   |
| F-6 | Installable app (PWA manifest + offline page)                                       | After launch, if people ask                       |

---

## Done

| Card | What                                                                               | When / commit        |
| ---- | ---------------------------------------------------------------------------------- | -------------------- |
| —    | Bilingual companion, preferences, sample prayer, clear-session flow                | 2026-11-26           |
| —    | Local crisis safeguards and verified helplines                                     | 2026-11-26           |
| —    | 35 passages each in WEB (English) and IRV (Malayalam), hashed from publisher files | 2026-11-26           |
| —    | Content-free error reporting                                                       | 2026-11-26           |
| —    | AI prayer with on-device removal of names, places, contacts                        | 2026-11-26           |
| —    | Minister-voiced prayers, ElevenLabs voice with emotion tags                        | 2026-11-26           |
| —    | Removed the old hosting platform; direct OpenAI and ElevenLabs; Cloudflare build   | 2026-11-27 · 50c70f7 |
| —    | Turnstile and rate limits on prayer and speech                                     | 2026-12-02 · 5860171 |
| —    | Ignore editor workspace file                                                       | 2026-12-02           |
| —    | Plan, decision records 0001–0007, this board                                       | 2026-12-02           |
