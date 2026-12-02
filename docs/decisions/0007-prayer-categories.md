# 0007 — Prayer categories

**Status:** Proposed · 2026-12-02 · waiting for the owner to confirm the list

## Problem

The app offers 7 situations: Health, Grief, Peace, Family, Work, Guidance, Thanksgiving. The owner's examples include **exams**, **love / relationships** and **accidents**, and those have no category. The free-text need still works for anything; the category only picks which verses are offered and frames the prayer.

## Proposal: 10 categories

| id              | English              | Malayalam (draft, needs native review) | New? |
| --------------- | -------------------- | -------------------------------------- | ---- |
| `health`        | Health               | ആരോഗ്യം                                |      |
| `grief`         | Grief                | ദുഃഖം                                  |      |
| `peace`         | Peace & worry        | സമാധാനം                                |      |
| `family`        | Family               | കുടുംബം                                |      |
| `relationships` | Love & relationships | സ്നേഹബന്ധങ്ങൾ                          | New  |
| `studies`       | Exams & studies      | പഠനം, പരീക്ഷ                           | New  |
| `work`          | Work & money         | ജോലി                                   |      |
| `safety`        | Travel & accidents   | യാത്ര, അപകടം                           | New  |
| `guidance`      | Guidance             | വഴികാട്ടൽ                              |      |
| `thanks`        | Thanksgiving         | നന്ദി                                  |      |

"Anything else" stays covered: choosing no category uses `peace` verses, which suits most needs.

## Candidate passages for the new categories (5 each, pending pastoral review)

None of these repeat a passage already in another category.

- **studies:** Proverbs 2:6 · Philippians 4:13 · Isaiah 41:10 · Daniel 1:17 · 2 Timothy 1:7
- **relationships:** 1 John 4:7 · 1 Peter 4:8 · Ecclesiastes 4:9–10 · Proverbs 17:17 · Ruth 1:16
- **safety:** Psalm 91:11 · Psalm 121:7–8 · Isaiah 43:2 · Joshua 1:9 · Deuteronomy 31:8

Each is extracted from the publisher files by `scripts/import-scripture.py`, never typed by hand or by AI.

## Owner decision needed

Confirm or edit the 10-category list. Then card `C-1` runs.
