# Kripalayam Kanban

Single source of truth for what is done, in progress, and next. Update it in the same commit as the work.

**Rules**

- One card in **In progress** at a time.
- A card moves to **Done** only when every task box is ticked and its "Done when" check passes. Write the date and commit.
- Anything found mid-work that is out of scope goes to **Fix later** with a one-line reason. Never drop it silently.
- Card IDs never change. Letters: `S` scope · `W` website · `R2`/`R3` later releases · `D` deploy/accounts · `H` hardening · `C` content · `Q` quality · `E` engineering process · `P` privacy/legal · `L` launch · `F` fix later.
- Estimates are for the agent doing the work, unless marked _owner_.

Last updated: 2026-12-02

---

## In progress

_(none)_

---

## Next up (in order)

### H-1 · Timeouts on every outside call · ~1 h

Why: without them a slow provider leaves the user staring at a spinner ([0006](decisions/0006-reliability-and-security.md)).

- [ ] Write failing tests: LLM and Turnstile calls abort after their limit
- [x] ElevenLabs → WaveSpeed voice: 25 s timeout in `src/lib/speech.server.ts` (done with V-2)
- [ ] LLM: pass `AbortSignal.timeout(25_000)` per attempt in `writePrayer`; map abort to `unavailable`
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
- [ ] "Choose your Bible tradition first" is easy to miss under the button; make it obvious (or pre-select / ask inline)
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
- [ ] Turnstile widget for the staging and production hostnames; copy site key and secret
- [ ] Decide the domain name (for example kripalayam.app), then buy it on Cloudflare Registrar

### D-4 · Spending caps · _owner ~15 min_

- [ ] WaveSpeed: keep a small prepaid balance; it is the hard cap. Set a low-balance email alert if offered
- [ ] Cloudflare: billing alert

### D-6 · ElevenLabs paid plan · _not needed_

- [x] The chosen voice works through WaveSpeed without an ElevenLabs plan (probe, 2026-12-02). The ElevenLabs key can be revoked.

### C-0 · Confirm categories · _owner ~5 min_

- [ ] Approve or edit the 10-category list in [0007](decisions/0007-prayer-categories.md)

### C-4 · Scripture for Catholic users · _owner ~5 min_

- [ ] Choose an option in [0003](decisions/0003-bible-editions.md) "Open question"

### S-0 · Confirm product scope · _owner ~10 min_

- [ ] Approve or edit the release split and the "Cut" list in [0008](decisions/0008-product-scope-and-releases.md) (Converse cut, pay-per-prayer cut, 3 programmes first)

### S-2 · Review the rewritten privacy text · _owner ~5 min_

- [x] Owner approved the English wording (2026-12-02)
- [ ] Read the new wording in `src/components/prayer-dialog.tsx` (Privacy dialog), English and Malayalam, against "Privacy consequences" in [0010](decisions/0010-wavespeed-provider.md)
- [ ] Malayalam wording checked by a native reader

### D-8 · WaveSpeed key and tier · _owner ~10 min_

- [x] Put the key in `.env.local` as `WAVESPEED_API_KEY=...` (2026-12-02)
- [ ] Before launch: top up to the Silver tier (Bronze allows only 5 tasks/min and 2 at once)

### S-1 · Default language · _owner ~2 min_

- [ ] Kerala-first launch with Malayalam as the default? (yes / no)

### P-3 · Pastoral reviewer · _owner, time varies_

- [ ] Find a priest or pastor (ideally one who reads Malayalam) to review every passage and 10 sample prayers per language
- [ ] Their approval flips `reviewStatus` to `approved`; record their name/role in `docs/privacy-release.md` with their permission
- [ ] Ask whether they can also review Release 2 content (54 programme pieces + library prayers), using the framework in [0008](decisions/0008-product-scope-and-releases.md)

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

**Q-5 · Voice starts faster** · ~3 h · a full Malayalam prayer takes ~27 s before audio starts. Speak paragraph 1 first and play it while the rest is made (mind the Bronze 2-at-once limit)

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

**P-1 · Re-verify provider retention** · ~1 h · WaveSpeed LLM and voice retention (ask support@wavespeed.ai in writing), Cloudflare logs; update `docs/privacy-release.md`

**P-2 · Public pages** · ~2 h · Privacy notice (mention Turnstile, WaveSpeed, the model provider, Cloudflare), Terms, "not medical or counselling advice" note, Scripture attribution page (CC BY-SA for Malayalam IRV)

**P-4 · Lawyer check** · _owner_ · 30-min consult on CC BY-SA attribution and the India DPDP Act notice

### Phase 6b — Website (Release 1 additions from [0008](decisions/0008-product-scope-and-releases.md))

**W-1 · Story-led home page** · ~4 h · after `S-0`

- [ ] Draft 4–5 short sections in English: hero, how a prayer works, the philosophy in one paragraph, privacy promise, start praying
- [ ] Malayalam written natively by the owner or a writer, not translated by machine
- [ ] Use the `frontend-design` skill; keep the sanctuary feel (no service catalogue)
- [ ] Phone first: check at 390 px

**W-2 · Privacy & Trust page** · ~2 h · merges with `P-2`; plain words: what leaves the device, what each provider sees, what is never kept, what we cannot promise

**W-3 · Malayalam AI disclosure matches English** · ~15 min · the Malayalam line under each prayer lacks "not a substitute for your pastor or priest" (`src/routes/index.tsx:589`)

**W-4 · Malayalam default** · ~30 min · after `S-1`; default `useState<Language>` to `ml` when no saved preference; update tests

**W-5 · Footer** · ~1 h · language switch, Privacy, Terms, Scripture credits, helplines

### Phase 7 — Launch

**L-1 · Pre-release gate** · ~1 h · run the `pre-release-verification` skill on the exact release commit
**L-2 · Production deploy** · ~45 min · same steps as staging, with production keys
**L-3 · Soft launch** · _owner_ · share with 20 people; collect feedback by form, not in-app analytics
**L-4 · Watch week** · ~15 min/day · check spend, uptime, rate-limit hits

---

## Release 2 — Daily practice (after launch; see [0008](decisions/0008-product-scope-and-releases.md), [0009](decisions/0009-editorial-content-architecture.md))

**R2-1 · Content system** · ~4 h · `content/` folder, frontmatter schema, tests (both languages, approved-only in production, valid passage IDs, prayer bodies pass `validatePrayer`)
**R2-2 · Language in the URL** · ~3 h · `/en/…` and `/ml/…` routes; switch keeps the page
**R2-3 · Grow the Scripture collection** · ~2 h · passages for daily rotation and the 3 programmes, imported by script, never typed
**R2-4 · Daily scripture + reflection page** · ~3 h · date-based pick; reflections written and reviewed
**R2-5 · Nine-day programmes: Peace, Strength in difficult times, Gratitude** · writing: _owner/writer_; build ~4 h · one link per day, no stored progress
**R2-6 · Prayer library** · writing: _owner/writer_; build ~2 h · morning, evening, family, marriage, children, difficult times, health, thanksgiving
**R2-7 · Pre-recorded audio** · ~3 h · script generates each approved piece once with the owner's voice; served as static files
**R2-8 · Blessing mode** · ~4 h · new mode in the prayer pipeline for occasions; same validation, eval set extended
**R2-9 · Our Philosophy page** · ~1 h

## Release 3 — Relationships library

**R3-1 · Topic list and outlines** · _owner_ · 9 topics from [0008](decisions/0008-product-scope-and-releases.md); source reading only, nothing copied
**R3-2 · Article template** · ~2 h · every article ends with real-help links; abuse/infidelity articles show domestic-violence helplines
**R3-3 · Verify domestic-violence helplines** · ~30 min · e.g. women's helpline 181 and Kerala services; official sources only
**R3-4 · Relationships section** · ~3 h · list + article pages, both languages

---

## Fix later

| ID   | Item                                                                                                             | Why it waits                                                                         |
| ---- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| F-1  | Git history still holds an old `.claude/settings.json` (commit 66681d8)                                          | Contains no secrets; rewrite only if it ever does                                    |
| F-2  | Remove ~20 unused UI dependencies (recharts, embla, cmdk, input-otp, …)                                          | No user impact; do before launch                                                     |
| F-3  | `src/routes/index.tsx` is 727 lines; split into form, result and dialogs components                              | Works; refactor once tests cover the UI (`E-3`)                                      |
| F-4  | `scripts/import-scripture.py` is dense one-letter Python; make it readable                                       | Runs correctly; tidy when adding categories                                          |
| F-5  | Speaking a need (transcription) stays off                                                                        | Recordings can't be de-identified on the device                                      |
| F-6  | Installable app (PWA manifest + offline page)                                                                    | After launch, if people ask                                                          |
| F-7  | Kripalayam Plus membership (accounts, Razorpay, GST)                                                             | Needs its own decision record replacing 0004; only after free users return regularly |
| F-9  | 9 TypeScript errors under `tsc --noEmit` (Turnstile env access, ErrorPage typing in tests); build and tests pass | Pre-existing; add `tsc --noEmit` to CI (`E-1`) and fix then                          |
| F-10 | AI SDK retries a failed LLM call twice by default (`maxRetries: 2`)                                              | Fine for 503s (unbilled); revisit if latency during outages is a problem             |
| F-11 | Try ElevenLabs v4 Turbo (same voice, half of v4's price, faster)                                                 | Owner chose v4; samples in `voice-samples/`                                          |
| F-8  | Add nine-day programmes 4–10                                                                                     | In batches of 3 after Release 2, as review capacity allows                           |

---

## Done

| Card | What                                                                                                                                      | When / commit        |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| —    | Bilingual companion, preferences, sample prayer, clear-session flow                                                                       | 2026-11-26           |
| —    | Local crisis safeguards and verified helplines                                                                                            | 2026-11-26           |
| —    | 35 passages each in WEB (English) and IRV (Malayalam), hashed from publisher files                                                        | 2026-11-26           |
| —    | Content-free error reporting                                                                                                              | 2026-11-26           |
| —    | AI prayer with on-device removal of names, places, contacts                                                                               | 2026-11-26           |
| —    | Minister-voiced prayers, ElevenLabs voice with emotion tags                                                                               | 2026-11-26           |
| —    | Removed the old hosting platform; direct OpenAI and ElevenLabs; Cloudflare build                                                          | 2026-11-27 · 50c70f7 |
| —    | Turnstile and rate limits on prayer and speech                                                                                            | 2026-12-02 · 5860171 |
| —    | Ignore editor workspace file                                                                                                              | 2026-12-02           |
| Q-4  | Light crisis: prayer always written; quiet 112 / 14416 line for self-harm or danger words; grief no longer blocked                        | 2026-12-02           |
| —    | Fixed: Pray for me never worked locally (Turnstile test key); Malayalam voice timed out (25 s → 60 s)                                     | 2026-12-02           |
| —    | Voice kept: ElevenLabs v3, voice 9vXHtvwThRIkqqC4GqoK (owner choice); Seed Audio rejected; cost measured (~₹13–16 per prayer with Listen) | 2026-12-02           |
| —    | Voice model → ElevenLabs v4 (same voice); about 2.5× cheaper than v3; live EN+ML check passed                                             | 2026-12-02           |
| V-1  | WaveSpeed probe: GPT models, JSON output, owner's voice EN+ML all pass                                                                    | 2026-12-02           |
| V-2  | Switched to WaveSpeed (one key); model comparison chose `openai/gpt-6.2-sol`; AI SDK error logging silenced; privacy text rewritten       | 2026-12-02           |
| —    | Plan, decision records 0001–0007, this board                                                                                              | 2026-12-02           |
