# Privacy and release review

> **Update 2026-11-27.** The earlier hosting platform's model gateway and its browser error reporter were removed. Prayer generation now calls OpenAI directly (`gpt-6-luna`, Responses API, `store: false`), and speech calls ElevenLabs directly. Entries below that mention "gateway" describe the state at review time and are kept as history. Retention and logging conclusions have not been re-verified for the direct providers. See "Re-verification needed" at the end.

## Delivered preview boundary

- Personal need text exists only in component memory. No generation, transcription, microphone access, or speech endpoint is wired up.
- The application saves only the two language and tradition preference keys. Its input and sample prayer are cleared on reload or new prayer.
- Browser verification observed no POST request during ordinary input submission or crisis interruption. This confirms this preview flow, not a guarantee about all hosting or browser telemetry.
- AI image generation used only a non-personal architectural prompt. It is unrelated to prayer processing.

## Application-owned privacy repairs — 2026-11-26

- Server error logging now discards all original arguments, including exception stacks, messages, cause chains, strings, and plain objects. It emits one fixed content-free diagnostic.
- The request middleware and catastrophic SSR fallback log the fixed diagnostic rather than the original exception or response body.
- The root error boundary no longer logs raw exceptions. Browser reporting receives a fixed message and fixed boundary label, never original errors, arbitrary context, route/query data, or stacks.
- Tests exercise English/Malayalam exception messages, nested causes, objects, Responses, and browser reporting callbacks.

## Unresolved privacy requirements

- Application code cannot certify independently injected hosting/editor/browser telemetry, infrastructure request-body handling, or third-party service retention from a local test.
- Gateway request-log documentation explicitly supports stored/redacted request and response bodies. No documented complete content-logging opt-out or contractual end-to-end guarantee was established.
- No personal processing call was made during this audit. Provider zero retention and `store: false` alone do not establish no-content-logging across all layers.
- Personal AI, transcription, and speech remain disabled. Enabling them would weaken the existing privacy promise without evidence.
- A privacy-approved processing path with documented no-content logging, no retention, and no training, plus hosting/telemetry confirmation, remains necessary before release. This is an external evidence blocker, not something an availability flag fixes.

## Scripture source verification — 2026-11-26

- Recommended starter size: 35 unique anchor references (five for each of seven situations), not the entire Bible. 35 English WEB excerpts plus 35 Malayalam IRV excerpts have been imported: 70 edition-specific records.
- Exact wording was extracted from eBible.org publisher USFX downloads using XML chapter/verse boundaries. Editorial titles, cross-references and notes are excluded; layout whitespace is normalized. Text is not translated, rewritten, or supplied from AI memory.
- Each excerpt records its publisher chapter URL, edition, category, reference, constituent verses, SHA-256 fingerprint and pending pastoral-review status.
- English WEB Classic 2020 stable text: Public Domain, confirmed at https://ebible.org/eng-web/copyright.htm . Trademark requires changed text not be presented as WEB; no wording was changed.
- Malayalam IRV BCS 2025: © 2017, 2019 Bridge Communication Systems; contributor Bridge Connectivity Solutions Pvt. Ltd.; CC BY-SA 4.0, confirmed at https://ebible.org/mal/copyright.htm . Attribution, source, license and whitespace-normalization notice accompany excerpts. The Scripture excerpt dataset is redistributed under CC BY-SA 4.0; the attribution does not claim publisher endorsement.
- RSV-CE is copyrighted, not a public-domain Catholic edition. Official rights: https://rsvce.friendshippress.org/ . The gratis quotation policy explicitly excludes websites and phone applications: https://www.friendshippress.org/pages/nrsvue-quick-faq . Do not apply the 500-verse allowance to this app.
- Official POC reading site: https://www.pocbible.com/ . Public online reading is not evidence of app redistribution permission; no open reuse license was confirmed.
- POC and RSV-CE remain unavailable with no Protestant or generated Malayalam substitution. A different Catholic edition would require an explicit edition decision and its own source/rights checks.
- Source-checked excerpts can be browsed separately from personal prayer, visibly marked as pending pastoral review. Verified personal-pipeline Scripture remains gated; no reviewer or approval is fabricated.

## Voice dependency

- ElevenLabs access and privacy approval remain prerequisites to voice integration. There is no alternate speech provider or browser speech substitute.

## Rule and app-wide coverage

**Rule:** Personal needs and recordings must not become logs, history, or training data; Scripture must retain the exact words of the chosen authorized edition, without invented approval or a silent substitute.

| User encounter / execution path                                    | Code read and outcome                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Need entry, submission, category selection, clear and reload       | Home route: transient React state; only language/tradition preference storage. Ordinary submissions still make no AI request. Browser verified no POST and no persisted need.                                                                                                                                          |
| Sample prayer and language/tradition changes                       | Home route and prayer rules: explicitly non-personal sample; bilingual content and tradition terminology remain separate from sourced Scripture. Browser checked both languages.                                                                                                                                       |
| Scripture reading and navigation                                   | Scripture component and corpus: five excerpts per category/language, source and license links, pending review label; no Catholic fallback. Browser checked all seven categories, next/previous and both languages.                                                                                                     |
| Scripture promise and privacy promise dialogs                      | Dialog code read; Scripture promise now accurately states sourced WEB/IRV and unresolved Catholic permission/review. Privacy promise continues to withhold an end-to-end guarantee.                                                                                                                                    |
| Microphone and Listen flows                                        | Home route and dialog code read: no recording, transcription or speech request is wired. Closed gates unchanged.                                                                                                                                                                                                       |
| Crisis and unsafe submission; support dialog                       | Home route, prayer rules, dialog and tests read: generation is interrupted, fixed verified helpline links remain. Browser checked crisis interruption and phone links.                                                                                                                                                 |
| Browser root failure / reporting hooks                             | Root boundary read at review time: raw exception logging removed; fixed-only browser report verified by tests. Updated 2026-11-27: the earlier browser reporter was removed. The root error component now renders fixed copy only and never reads, renders, or logs the error; covered by `src/test/privacy.test.tsx`. |
| Request middleware and SSR fallback                                | Start, server and error-capture modules read: fixed-only diagnostics; original errors and cause chains are no longer retained for reporting.                                                                                                                                                                           |
| Error-page fallback                                                | Error-page module read: static generic HTML, no personal content interpolation.                                                                                                                                                                                                                                        |
| Background jobs, personal-generation endpoints, database functions | Source tree searched: none exist in this app; no Cloud database is connected. Static public Scripture excerpts do not store personal needs.                                                                                                                                                                            |
| Hosting telemetry and AI provider request logs                     | Outside application-owned code; documentation reviewed at review time, no complete no-content-logging guarantee established. Not marked verified. Re-check for the direct providers (see end).                                                                                                                         |

## Validation

- 38 tests passed across prayer safeguards, Scripture integrity/tradition selection, browser redaction, and routing.
- Live browser flow passed at widths 887, 390 and 1280: English/Malayalam Scripture, all categories, sample, no Catholic fallback, ordinary unavailable submission, crisis interruption, clear/reload and preference-only storage.
- No browser runtime errors and no POST during need submission or crisis interruption; preview build reports OK.
- John 14:27 in both languages cross-checked against the publisher's displayed chapter. Archive parsing and hashes establish the remaining excerpts' extraction integrity, not pastoral approval.

## Helpline source checks — 2026-11-26

- Tele-MANAS short code 14416: https://dghs.mohfw.gov.in/national-mental-health-programme.php
- Alternate 1800-891-4416: https://www.iitk.ac.in/counsel/TeleManas.php (Government-funded institution). The DGHS page formats another number as 1800-89-14416; use 14416 as the primary number.
- Emergency 112: https://www.mha.gov.in/emergency-response-support-system-erss
- Kerala DISHA 1056: https://kerala.gov.in/whatsnewdetailwise/NjQyOTk4MDkzLjc2 (official page dated 2023; directory checks also show 1056). Recheck source currency before public release.
- These are source verifications, not test calls or guarantees of live service availability.

## Safety limitations

- A tested local bilingual pattern prefilter handles the specified crisis idioms and dangerous requests. All other requests return unavailable; none are authorized for AI processing.
- It is not a complete clinical classifier. Pastoral and bilingual safety review remain requirements for a live release.

## Prayer and listening enabled with de-identification — 2026-11-26

- Owner decision: enable AI prayer and speech, removing personal details before sending instead of waiting for an end-to-end no-logging guarantee.
- On the device, listed names, recognised names after relationship words/honorifics, hospital/place names become placeholders; phone numbers, emails, links, and handles are dropped. Names are restored only in the browser. The server repeats contact removal and the crisis prefilter.
- Encryption or hashing before sending is not possible for this purpose: the model must read the words to write the prayer. Transport is HTTPS.
- Model endpoints used at review time (openai/gpt-6-astra Responses through the earlier model gateway; elevenlabs/eleven_v3 speech) are listed with zero provider data retention. Gateway request logs may still hold the de-identified text; the privacy copy states this. The current endpoints are gpt-6-luna (OpenAI direct) and ElevenLabs direct; see "Re-verification needed".
- Speech receives a server-signed, placeholder-free spoken version; the signature covers a hash of the text, passage, language, and a 10-minute expiry. Audio stays in memory and is released on clear.
- Residual risk: automatic detection can miss names (especially Malayalam names typed outside the names box) and other identifying details. "What was shared" shows the exact text sent.
- Transcription remains off because recordings cannot be de-identified on the device.

## Voice moved to the owner's ElevenLabs account — 2026-11-26

- Owner chose a Voice Library voice that the earlier model gateway did not offer, so speech now goes directly to the owner's linked ElevenLabs account. ElevenLabs account settings (including any history or retention options) now govern the de-identified spoken text.
- The spoken text is still server-signed and name-free; voice-direction tags come from a fixed allowlist and never appear on screen.
- That account is currently on a plan that cannot use Voice Library voices through the API, so Listen shows "voice unavailable" until the plan is upgraded.

## Re-verification needed — 2026-11-27

Required before release. None of these has been verified for the direct providers:

- OpenAI, `gpt-6-luna` through the Responses API with `store: false`: confirm the current logging, retention and training terms for this model and account. `store: false` alone does not establish no-content-logging.
- ElevenLabs direct: confirm history and retention settings on the owner's account for the de-identified spoken text.
- Cloudflare Workers: confirm what request and body logging the hosting account keeps, and whether any observability is enabled.
- Entries above that say "gateway" describe the removed model gateway and are kept as review history.

## Provider moved to WaveSpeed — 2026-12-02

- One WaveSpeed key now serves prayer writing (`openai/gpt-6.2-sol` through `https://llm.wavespeed.ai/v1`, Responses API) and voice (`elevenlabs/eleven-v3` through `https://api.wavespeed.ai`, the owner's chosen voice).
- WaveSpeed documents no zero-retention option and no explicit no-training commitment. Generated audio is kept up to 7 days unless deleted, so the server deletes each voice task right after decoding the audio.
- The in-app privacy text no longer says providers keep no copy. It now says Kripalayam keeps none, and that WaveSpeed and the model provider may keep request records under their own terms. Malayalam wording needs native review.
- Fixed: the AI SDK's default error handler printed failed requests, including the de-identified need, to the console. It is now silenced and tested.
- Still to verify before release: WaveSpeed's actual retention for LLM requests, and Cloudflare logging (Kanban `P-1`).

## Voice deletion verified — 2026-12-02

`bun scripts/verify-voice-deletion.ts` made one recording of invented text, then deleted it the way the app does.

- **Deleted:** the task record. It returns `status: "deleted"` with no outputs.
- **Not deleted:** the audio file. It stayed downloadable from WaveSpeed's CloudFront storage 30 seconds after deletion, which matches WaveSpeed's documented 7-day retention for generated files.

Kripalayam never sends that file link to the browser (audio comes back inline as base64), so only WaveSpeed holds it. The privacy text now says so. The next step is to ask WaveSpeed support in writing whether deletion also purges stored files (Kanban `P-1`).

## Light crisis handling — 2026-12-02 (owner decision)

Kripalayam is a prayer app, not a crisis service.

- **Before:** self-harm or danger language replaced the prayer with a helpline dialog.
- **Now:** the prayer is always written. One quiet line under it links 112 and Tele-MANAS 14416. Grief or sadness alone no longer triggers anything.
- **Still refused:** unsafe requests (curses, stopping treatment, guaranteed cures or wealth).
- **Where the line is decided:** both on the device (`assessLocalNeed`) and by the model (`supportNote`). The device check means the line shows even when the server fails.
- **Browser check:** an invented self-harm need produced a fitting prayer plus the line.
