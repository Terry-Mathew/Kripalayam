# Kripalayam — build plan

## Positioning

> **A quiet place for faith, relationships and life's important moments.**

A personal sanctuary, not a church website, a religious social network or a generic AI chatbot. Christian in its values, without a Bible answer to every question. English and Malayalam are equal, each written natively. The AI is always disclosed as an AI companion, never as a priest.

## Releases

| Release | Pillar                   | What ships                                                                                                             | Record                                               |
| ------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **1**   | Private spiritual refuge | Personal prayer + Listen, verse beside it, quiet helpline line for self-harm language, story-led home, Privacy & Trust | This plan                                            |
| 2       | Daily spiritual practice | Daily scripture + reflection, 3 nine-day programmes, prayer library, blessings                                         | [0008](decisions/0008-product-scope-and-releases.md) |
| 3       | Relationships            | Original bilingual articles on preparing for and living in marriage                                                    | [0008](decisions/0008-product-scope-and-releases.md) |
| Later   | —                        | Membership, voice input, saved progress (each needs its own decision first)                                            | [0008](decisions/0008-product-scope-and-releases.md) |

**Cut:** live two-way voice conversation, pay-per-prayer pricing, and a separate "Narrate" mode. Reasons are in [0008](decisions/0008-product-scope-and-releases.md).

## What Release 1 does

A person writes what they are going through (an exam, an illness, a relationship, an accident, grief, anything), chooses English or Malayalam, and receives a short prayer written as a pastor or priest praying for them. A comforting Bible verse from a checked source is shown beside it, and the prayer can be read aloud.

## How a prayer is made

```
Browser                                   Cloudflare Worker                       Outside services
───────                                   ─────────────────                       ────────────────
1. Person types need, picks language,
   tradition, category
2. Names/places → [N1]/[P1]; phones,
   emails, links removed ON THE DEVICE
3. Crisis words checked on the device ──► 4. Contact details stripped again
                                          5. Crisis check again (always first)
                                          6. Kill switch → rate limit → Turnstile ──► Cloudflare Turnstile
                                          7. Pick ≤5 verses for the category
                                             from the static collection
                                          8. Ask the model for prayer + verse ID ───► OpenAI (25 s limit)
                                          9. Validate: length, no quotes, no
                                             promises, placeholders, Amen,
                                             Jesus name; one correction max
                                         10. Sign the spoken version (30 min)
11. Names restored in the browser only ◄─
12. Verse shown from the stored text
13. Listen ─────────────────────────────► 14. Check signature, rate limit ─────────► ElevenLabs (20 s limit)
15. Audio plays from memory; cleared on "New prayer"
```

Nothing personal is stored anywhere. Device storage holds only language and tradition.

## Decisions (read these first)

| Question                           | Answer                                                             | Record                                                   |
| ---------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| Which tech stack?                  | Keep TanStack Start + React on Cloudflare Workers                  | [0001](decisions/0001-tech-stack.md)                     |
| Do we need RAG?                    | No. About 5 reviewed verses per category, stored in the repo       | [0002](decisions/0002-no-rag.md)                         |
| Do we need a Bible licence?        | Not for the editions chosen; attribution is required for Malayalam | [0003](decisions/0003-bible-editions.md)                 |
| Database or login?                 | Not for the first release                                          | [0004](decisions/0004-no-database-no-auth.md)            |
| How do we stop credit abuse?       | Seven layers, from Turnstile to hard spend caps                    | [0005](decisions/0005-abuse-and-cost-protection.md)      |
| How do we stop crashes?            | Timeouts, security headers, a message for every failure, CI        | [0006](decisions/0006-reliability-and-security.md)       |
| Which categories?                  | 10, adding exams, relationships, travel/accidents                  | [0007](decisions/0007-prayer-categories.md)              |
| What ships when; what is cut?      | Three releases; Converse and pay-per-prayer cut                    | [0008](decisions/0008-product-scope-and-releases.md)     |
| Where does editorial content live? | Markdown in the repo, reviewed, audio recorded once                | [0009](decisions/0009-editorial-content-architecture.md) |

## Where we are

**Built (about 70% of a first release):** prayer writing in both languages, de-identification, validation, a quiet helpline line for self-harm language, 70 sourced verses, voice, Turnstile, rate limits, 81 passing tests.

**Missing:** timeouts, security headers, new categories, a prayer-quality eval, CI, browser tests, staging and production deploys, public privacy/terms pages, pastoral review.

## Phases

Times are agent working time, excluding owner tasks and waiting.

| Phase | Goal                                              | Cards                                | Time   |
| ----- | ------------------------------------------------- | ------------------------------------ | ------ |
| 1     | Harden: nothing hangs, nothing leaks              | H-1…H-5, E-1                         | ~6 h   |
| 2     | Content: new categories and the Catholic decision | C-1…C-3                              | ~4 h   |
| 3     | Quality: prayers measured, voice tested           | Q-1…Q-3                              | ~4 h   |
| 4     | Deploy to staging, behind caps and WAF            | D-2, D-3, D-5, D-7                   | ~2.5 h |
| 5     | Test: browser, accessibility, load                | E-2…E-5                              | ~6 h   |
| 6     | Privacy, legal, story-led home page               | P-1, P-2, W-1…W-5 (+ owner P-3, P-4) | ~12 h  |
| 7     | Launch                                            | L-1…L-4                              | ~2 h   |

**Release 1 total: about 37 hours of build work** (28 h + 9 h website cards), roughly 5–6 working days, plus owner tasks. The longest external wait is usually the pastoral reviewer (`P-3`), so start that now.

The live board is [KANBAN.md](KANBAN.md).

## Engineering principles for this project

1. **Test first.** Write the failing test, then the code (`superpowers:test-driven-development`).
2. **Small commits, each green.** test, lint and build pass before every commit.
3. **Fail calm.** Every outside call has a timeout; every failure has a translated message; no stack traces reach users or logs.
4. **Privacy is a feature.** Needs and prayers are never logged, stored or used in fixtures.
5. **Exact Scripture only.** Verse text comes from hashed publisher files, never from AI.
6. **Decisions are written down.** A new decision record before any change to stack, data or safety rules.
7. **Track everything.** Out-of-scope findings go to Kanban "Fix later" immediately.

## Skills and tools

No new GitHub skills are needed. These are already installed and cover the work:

| Need                      | Skill                                        |
| ------------------------- | -------------------------------------------- |
| Test-first development    | `superpowers:test-driven-development`        |
| Proof before "done"       | `superpowers:verification-before-completion` |
| Secrets check before push | `secret-leak-preflight`                      |
| Prayer quality evals      | `prompt-evaluation-runner`                   |
| Browser tests             | `webapp-visual-testing`                      |
| Release gate              | `pre-release-verification`                   |

Installing more third-party skills adds code that runs on your machine; each one would need the same security review as the last batch.
