# 0003 — Bible editions and licensing

**Status:** Accepted · 2026-12-02 · one owner question open (Catholic users, below)

Research summary from 2026-12-02, with sources. This is not legal advice; items marked **[lawyer]** go to the 30-minute consult (Kanban `P-4`).

## Do we need a licence?

**No, for the two editions the app uses.** The Bible's original text is ancient, but every translation is a separate work with its own copyright. Some translations are public domain or openly licensed, and those are the only ones used here.

## Decision

| Language  | Edition                                                         | Licence       | What we must do                                                                                                                                                   |
| --------- | --------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| English   | **World English Bible (WEB)**                                   | Public domain | Show text unchanged. "World English Bible" is a trademark: never use the name on edited text. <https://ebible.org/eng-web/copyright.htm>                          |
| Malayalam | **Indian Revised Version (IRV)**, Bridge Connectivity Solutions | CC BY-SA 4.0  | Show copyright line, source, licence link, and that whitespace was normalized. Publish the verse data file under CC BY-SA. <https://ebible.org/mal/copyright.htm> |

Both are already imported (35 passages each) with SHA-256 fingerprints from the publisher files.

### What CC BY-SA means for us, in plain words

Showing an unchanged verse next to our own prayer is a **collection**, not an adaptation. Our app code and the AI prayers do **not** become CC BY-SA. Only the verse data file (`src/lib/scripture-data.json`) and any verse we edit carry CC BY-SA. Keep verse data in its own file with its own licence note, which `scripts/SCRIPTURE-LICENSE.md` already does. <https://wiki.creativecommons.org/wiki/ShareAlike_interpretation> **[lawyer]** to confirm the collection reading.

## Options considered

| Edition                                                         | Status                                         | Why not chosen (now)                                                                                              |
| --------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| WEB Catholic edition (`eng-web-c`)                              | Public domain, includes deuterocanon           | Same wording as WEB for every passage we use. Adopt as the English source label if the owner picks option A below |
| Berean Standard Bible (BSB)                                     | Public domain since 2023                       | Fallback for English. Very readable, but no deuterocanon                                                          |
| KJV                                                             | Public domain except in the UK (Crown patent)  | Archaic; UK status unclear **[lawyer]**                                                                           |
| Douay-Rheims (Challoner)                                        | Public domain                                  | Archaic                                                                                                           |
| Malayalam 1910 Sathyavedapusthakam, modern spelling (`mal2015`) | CC BY-SA 4.0, © 2015 The Free Bible Foundation | Fallback for Malayalam. IRV is already a light revision of the 1910 text                                          |
| Malayalam Contemporary Bible (`malc`, Biblica)                  | CC BY-SA 4.0 plus trademark rules              | Second fallback; more modern language                                                                             |
| POC Bible (KCBC, Catholic)                                      | Copyrighted, no public permission process      | Needs written permission from KCBC                                                                                |
| BSI modern Malayalam, New Malayalam Version                     | Copyrighted; rights process not found          | Not pursued                                                                                                       |
| RSV-CE                                                          | Copyrighted; free-quote policy excludes apps   | Not allowed                                                                                                       |

Sources: <https://ebible.org/find/details.php?id=eng-web-c>, <https://berean.bible/terms.htm>, <https://ebible.org/Scriptures/details.php?id=mal2015>, <https://ebible.org/find/details.php?id=malc>, <https://copyright.gov.in/Copyright_Act_1957/chapter_v.html>.

## Known wording issues for the reviewer

- Malayalam Old Testament passages in IRV/1910 can render God's name as **യഹോവ** (Jehovah). Catholic readers expect **കർത്താവ്** (Lord). The pastoral reviewer (`P-3`) should flag any passage where this appears.
- IRV uses **യേശു**; Catholic usage is **ഈശോ**. The prayer already uses the right name per tradition; the verse text cannot be edited without breaking the "unchanged text" rule.

## Open question for the owner: Scripture for Catholic users

Today Catholic users see **no verse** (`getSourcedPassages` returns nothing unless the tradition is Protestant).

| Option              | What happens                                                                                                                                                                                   | Trade-off                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **A (recommended)** | Catholic users see the same verses, labelled with the edition. English is sourced from the WEB Catholic edition. Passages with യഹോവ are swapped for New Testament or Psalm passages without it | Everyone gets a verse now. Some Malayalam wording is Protestant-style (യേശു) |
| B                   | Keep the current behaviour: no verse for Catholic users                                                                                                                                        | Nothing feels "wrong" to Catholics, but they get less                        |
| C                   | Ask KCBC for POC Bible permission                                                                                                                                                              | Most authentic; slow and uncertain. Can run alongside A                      |

Choosing A or C is a change to Scripture behaviour, so it needs the owner's explicit approval (`AGENTS.md`). Kanban card `C-4`.

## Rules that stay

- Verse text only from hashed publisher files, never typed or generated.
- No silent fallback between editions: each edition is an explicit choice with its own provenance record.
- `reviewStatus` stays `pending` until a qualified reviewer approves.
