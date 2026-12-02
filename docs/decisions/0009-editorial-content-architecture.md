# 0009 — Editorial content architecture

**Status:** Proposed · 2026-12-02 · applies from Release 2 ([0008](0008-product-scope-and-releases.md))

## Decision

Editorial content (reflections, programme days, library prayers, articles) lives in the repo as **Markdown files with a small header**, one file per language, validated by tests. There is no CMS and no database.

```
content/
  nine-days/peace/day-1.en.md
  nine-days/peace/day-1.ml.md
  prayers/morning.en.md
  prayers/morning.ml.md
  daily/2027-01-01.en.md   (or a rotation list that points into the Scripture collection)
  articles/communication-before-marriage.en.md
```

Each file's header (frontmatter):

```yaml
id: nine-days/peace/day-1
language: ml
passage: web_en_JHN_14_27_27 # an ID from the Scripture collection, never pasted verse text
status: draft | in-review | approved
reviewedBy: "Fr. … (role)" # filled only by the reviewer, with their permission
audio: /audio/nine-days/peace/day-1.ml.mp3
```

## Rules enforced by tests

- Every piece exists in **both** languages with the same `id`.
- Only `approved` pieces render in production. Drafts are visible only in local dev.
- `passage` must point to an existing record in the Scripture collection. Verse text is never typed into content files.
- Prayer bodies pass the same checks as AI prayers (`validatePrayer`): no quotations, no citations, no promises, ends with Amen.

## Audio: record once, not on every listen

Static content gets its audio **generated once** with the owner's ElevenLabs voice at publish time and served as a static file (from `public/` or Cloudflare R2 if it grows past ~25 MB).

- It costs one generation per piece, not one per listener.
- It plays instantly and works when ElevenLabs is down.
- No user data is involved.

Live ElevenLabs calls stay only for personal prayers and blessings.

## Bilingual routing

- Language goes in the URL: `/ml/…` and `/en/…`. Search engines can then index both, people can share links in either language, and the language switch keeps the same page.
- The saved language preference picks the default on the first visit to `/`.

## Why not a CMS (Sanity, Contentful, Notion…)

- There are fewer than 300 pieces and one editor.
- Git already gives a review history, which the theological sign-off needs.
- A CMS adds an account, an API key, a build hook, and a monthly cost.

## Revisit when

There are several non-technical writers, or the library passes about 500 pieces.
