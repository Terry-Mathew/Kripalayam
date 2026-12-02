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

### H-2 · Security headers · ~30 min remaining

- [x] Test: every HTML and API response carries the headers listed in [0006](decisions/0006-reliability-and-security.md) (`src/test/server-headers.test.ts`)
- [x] Add headers in `src/server.ts` (CSP in report-only mode first; `font-src 'self'`; 5xx responses set `Cache-Control: no-store`)
- [ ] Check in the browser that Turnstile, audio playback and self-hosted fonts still work with CSP on
- [ ] Switch CSP to enforcing after staging check (depends on `D-3`)

Done when: securityheaders.com grade A on staging, nothing broken in the browser.

### H-3 · Friendly messages for every failure state · browser + native Malayalam check remaining

- [x] Player: handle 429 (busy), 504 (timeout), and offline with translated copy (`src/test/prayer-player.test.tsx`)
- [x] Form: auto-refresh expired Turnstile tokens and show "Just a moment, checking you're not a robot…" instead of "unavailable"
- [x] Form: highlight, alert, and focus the Bible tradition picker when submitting without a tradition
- [x] Form: detect `navigator.onLine === false` on submit and show a calm offline message (keeping local unsafe/crisis checks active)
- [x] Unit tests cover every state in English and Malayalam (`src/test/prayer-form-states.test.tsx`)
- [ ] Native Malayalam review of new robot-check, busy, timeout, and offline messages + quick browser check at 390 px / 1280 px

Done when: every state in [0006](decisions/0006-reliability-and-security.md) §5 has a test and a translated message.

### H-4 · Self-host fonts · Done (browser checked 2026-12-03)

- [x] Download DM Sans, Lora, Noto Sans Malayalam variable `.woff2` subsets (246 KiB total) into `public/fonts/`
- [x] Replace Google Fonts links in `src/routes/__root.tsx` with `@font-face` rules in `src/styles.css` and set `font-src 'self'`
- [x] Add the font licences (SIL OFL 1.1) to `public/fonts/LICENSES.md`
- [x] Confirmed zero Google Fonts requests and clean Malayalam rendering at 390 px and 1280 px in live browser check

Done when: no request to `fonts.googleapis.com` or `fonts.gstatic.com` in the browser network tab.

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

### S-1 · Default language · _resolved 2026-12-03_

- [x] Owner decided: keep English as default, with the Malayalam switch visible in both header and footer (`W-4` dropped)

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

**W-1 · Story-led home page** · _built 2026-12-03; awaiting native Malayalam & owner copy sign-off_ (`src/routes/index.tsx`, `src/components/home-sections.tsx`, interactive Hairline `src/components/sanctuary-arch.tsx`; verified at 390 px and 1280 px)

**W-2 / P-2 · Privacy & Trust, Terms, and Scripture Credits pages** · _built 2026-12-03; awaiting 13 owner placeholders in `src/content/legal/owner-facts.ts`, native Malayalam review, and lawyer check (`P-4`)_ (`/privacy`, `/terms`, `/scripture`; `noindex` stays on until all 13 facts are filled)

**W-5 · Shared Header & Footer** · _built 2026-12-03_ (`src/components/site-shell.tsx`, `site-header.tsx`, `site-footer.tsx`, `mobile-menu.tsx`, `language-toggle.tsx`; language switch, Privacy, Terms, Scripture credits, direct `tel:` helplines, new-tab legal links on `/pray`)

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
| F-10 | AI SDK `onError` swallows provider 429/402 into `unavailable` on prayer stream; needs silent capture inside `onError` | Found in Track A testing; needs careful no-log test before changing `onError` |
| F-11 | Try ElevenLabs v4 Turbo (same voice, half of v4's price, faster)                                                 | Owner chose v4; samples in `voice-samples/`                                          |
| F-12 | Global Durable Object for `PLAYBACK_GUARD` + daily spend cap (today replay guard is per-isolate in memory)        | Prevents cross-isolate replay and adds a global daily cap; needs Wrangler DO config  |
| F-13 | Serve pre-generated static Scripture MP3s instead of calling `/api/speech` live on every Listen                   | Script scaffold added (`scripts/generate-scripture-audio.ts`); await owner run + R2/public choice |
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
| H-1  | Timeouts on LLM (25 s, `maxRetries: 1`) and Turnstile (5 s); voice timeout maps to HTTP 504; fixed built-Worker `env` rate-limit bug      | 2026-12-02           |
| H-5  | Kill switches (`PRAYER_ENABLED`, `SPEECH_ENABLED`), Turnstile prod guard, 10-min playback grant + replay guard, 16 KB cap, IPv6 /64, `waitUntil` | 2026-12-02     |
| E-1  | GitHub Actions CI (`test`, `lint`, `tsc`, `build`), Dependabot, and `scripts/generate-scripture-audio.ts` dry-run scaffold                | 2026-12-02           |
| W-3  | Malayalam AI disclosure updated to match English pastor/priest line                                                                       | 2026-12-02           |
| F-9  | Fixed all 9 `tsc --noEmit` errors (now 0 errors)                                                                                          | 2026-12-02           |
| H-3/H-4 | Self-hosted fonts (0 Google requests), form error states, Turnstile auto-refresh, GitHub CI green                                       | 2026-12-03           |
| F-3 / W-1 / W-2 / W-5 | Brand redesign (warm ivory/navy/antique gold), Hairline `<SanctuaryArch />`, 5 routes (`/`, `/pray`, `/privacy`, `/terms`, `/scripture`), Prayer modular split + Listen language-switch fix, centralized `owner-facts.ts` placeholders | 2026-12-03 |
