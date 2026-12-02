# 0008 — Product scope and releases

**Status:** Proposed · 2026-12-02 · the owner confirms the release split and the items marked "cut"

## Context

The owner's planning notes describe a much larger Kripalayam than the prayer tool that exists:

- Three pillars: relationships, daily spiritual practice, a private spiritual refuge
- A nine-section website
- A virtual spiritual guide with four voice modes
- Nine-day programmes, blessings, a marriage content library
- Paid membership

Building all of it before launch would delay the first release by months. Several parts also conflict with the safety and privacy rules the app already enforces. This record decides what ships when, and what is cut.

## Positioning (kept)

> **A quiet place for faith, relationships and life's important moments.**

- It is a personal sanctuary. It should not look like a church website, a religious social network, or a generic AI chatbot.
- It is Christian in its values. It does not give a Bible answer to every question.
- English and Malayalam are equal. Malayalam copy is written natively, never machine-translated.
- The AI is always disclosed as an AI-created companion. It is never presented as a priest, never claims divine authority, and never promises miracles.

## Releases

### Release 1 — Personal prayer (the current plan, ~28 h build)

The private-refuge pillar, already about 70% built:

- Personal prayer in English and Malayalam
- Listen (voice)
- Verse beside each prayer
- Crisis safety

**Additions from the notes:**

- A home page that tells the Kripalayam story in a few short sections, not a list of services
- A Privacy & Trust page in plain language
- A Malayalam AI-disclosure line matching the English one
- Malayalam as the default language, if the owner confirms a Kerala-first launch

### Release 2 — Daily practice (~3–4 weeks including writing and review)

All static content written and reviewed in advance, so there is no AI call at runtime, no per-use cost, and no privacy risk:

- **Daily scripture and reflection.** One reviewed passage and reflection per day, picked from the collection by date.
- **Nine-day programmes.** Launch with **3**, not 10: _Peace_, _Strength in difficult times_, _Gratitude_. Each day has a passage, a short reflection, a guided prayer, a reflection question, and pre-recorded audio. That is 27 days × 2 languages = 54 reviewed pieces. Ten programmes would be 180 pieces, which a single reviewer cannot clear before launch. Add programmes in batches after launch.
- **Prayer library.** Original prayers for morning, evening, family, marriage, children, difficult times, health, and thanksgiving. Static, reviewed, with recorded audio.
- **Blessings.** A short AI blessing for an occasion (birthday, wedding, anniversary, new baby, a hard day). This reuses the personal-prayer pipeline as a new mode with the same validation and safety checks.
- **Our Philosophy** page.

### Release 3 — Relationships library (~6–8 weeks, mostly writing and review)

Original bilingual articles on preparing for marriage and on married life: understanding your partner, communication, money expectations, intimacy and boundaries, family backgrounds, conflict, forgiveness, rebuilding trust, parenting.

- **Content type:** editorial articles, **not an AI chat.** An AI that "discusses relationship difficulties" is counselling, and the notes themselves rule out replacing professional counselling.
- **Help links:** every article ends with where to find real help (a counsellor, a pastor, helplines). Articles on abuse or infidelity show the domestic-violence helplines.
- **Sources:** Focus on the Family, the Gottman Institute, and Prepare/Enrich are **reference reading only**. Nothing is copied or paraphrased closely. Prepare/Enrich is a licensed assessment and cannot be reproduced at all.

### Later, each needing its own decision record first

| Item                                        | Why it waits                                                                                                                                                                                                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Kripalayam Plus membership (₹299/month)** | Needs accounts, payments (Razorpay for UPI and Indian cards, not Stripe), GST invoices, refunds, and a privacy review. This would replace [0004](0004-no-database-no-auth.md). Only worth it once free users return regularly.                                   |
| **Speak** (visitor talks instead of typing) | Voice recordings cannot have names removed on the device, so the de-identification promise breaks. Chrome's built-in speech recognition sends the audio to Google, so it is not private either. Revisit when good on-device Malayalam speech recognition exists. |
| **Saved progress / prayer history**         | Needs explicit consent and storage. Release 2 avoids this: each programme day has its own link (`/nine-days/peace/3`), so people can bookmark where they are without the app storing anything.                                                                   |

## Cut

| Item                                                                               | Why                                                                                                                                                                                                                                                                                                              |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Converse** (two-way live voice conversation)                                     | It is exactly the "generic AI chatbot" the positioning rejects. It is the most expensive feature by far (real-time voice is billed per minute). It sends raw voice to providers, and its open-ended talk about relationships drifts into counselling. Personal prayer plus Listen gives the same comfort safely. |
| **Narrate** as a separate capability                                               | It is the same as Listen: one voice that reads prayers, verses and reflections.                                                                                                                                                                                                                                  |
| **Pay-per-prayer (₹49 / ₹99)**                                                     | Charging for an individual prayer or blessing reads as selling blessings, which the notes themselves warn against. It also invites the expectation of a "stronger" paid prayer. If revenue is needed, charge for convenience (Plus: downloadable audio, extra programmes) or accept voluntary donations.         |
| **"Membership" in the main menu at launch**                                        | There is nothing to buy yet. A menu item with nothing behind it costs trust.                                                                                                                                                                                                                                     |
| **Separate "Preparing for Marriage" and "Life After Marriage" sections at launch** | Combined into one **Relationships** section in Release 3, split later if the library grows.                                                                                                                                                                                                                      |

## Website structure by release

| Section                                                               | Release |
| --------------------------------------------------------------------- | ------- |
| Home (story-led)                                                      | 1       |
| Pray (personal prayer + Listen)                                       | 1       |
| Privacy & Trust                                                       | 1       |
| Daily (scripture + reflection)                                        | 2       |
| Nine Days                                                             | 2       |
| Prayers & Blessings (library + blessing mode)                         | 2       |
| Our Philosophy                                                        | 2       |
| Relationships                                                         | 3       |
| Membership                                                            | Later   |
| Footer: language switch, privacy, terms, Scripture credits, helplines | 1       |

## Editorial review framework (applies to every release)

Every prayer, reflection, programme day and article passes these checks before publishing. The reviewer signs off per piece.

1. Scripture is exact and attributed (from the hashed collection only)
2. Theologically sound and respectful across Catholic, Orthodox and Protestant traditions
3. No invented Bible quotations
4. No promised miracles, cures or outcomes
5. Never replaces medical, psychological or marriage counselling, and points to real help where needed
6. Malayalam written natively and checked by a native reader
7. "Nine-day programme" is kept distinct from formal novenas tied to a particular tradition

AI may help with drafting. A person rewrites it, and the reviewer approves it.
