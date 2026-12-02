# 0002 — No RAG: a small, reviewed, static Scripture collection

**Status:** Accepted · 2026-12-02

## Question

Does the app need RAG (retrieval-augmented generation: storing the Bible in a vector database and searching it for each prayer)?

## Decision

**No.** Use a hand-picked set of passages: about five per category per language, stored as static JSON in the repo (`src/lib/scripture-data.json`). For each prayer the server passes only that category's passages to the model, the model picks one by ID, and the app shows the exact stored text beside the prayer.

This is how the app already works. It needs no new infrastructure.

## Why

| Concern       | Static collection (chosen)                                       | RAG over the whole Bible                                    |
| ------------- | ---------------------------------------------------------------- | ----------------------------------------------------------- |
| Accuracy      | Every verse is checked against the publisher file (SHA-256)      | Search can return a verse that reads badly out of context   |
| Pastoral care | Every verse can be reviewed by a person before release           | 31,000 verses cannot all be reviewed                        |
| Cost          | Zero: the file ships with the app                                | Embedding calls, a vector database, more latency per prayer |
| Failure modes | None at runtime                                                  | One more service that can time out or go down               |
| Privacy       | The need is never sent to an embedding service                   | Each need goes to one more processor                        |
| Size          | 7–10 categories × 5 passages × 2 languages ≈ 100 records, ~60 KB | Full corpus plus vector index                               |

A prayer app needs a few comforting, well-known verses per situation. It does not need verse search.

## Rules that stay in place

- The AI never writes Scripture from memory. It only picks a passage ID. The prayer itself contains no quotations (validated by `src/lib/prayer-rules.ts`).
- Verse text comes only from the stored record and is shown with its translation name and attribution.
- `reviewStatus` stays `pending` until a qualified person approves the passage. The app labels pending passages.

## Revisit when

- The collection grows past about 1,000 passages, or
- The owner wants a free-text "find a verse about…" feature. Even then, try keyword tags before adding vectors.
