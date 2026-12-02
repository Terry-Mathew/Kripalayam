# Decision records

Each file records one engineering decision: what was chosen, why, what was rejected, and when to revisit it. A decision changes only by adding a new record that replaces the old one. Old records are never edited after they are marked **Accepted**.

| #                                              | Decision                                                      | Status                                    |
| ---------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------- |
| [0001](0001-tech-stack.md)                     | Tech stack: TanStack Start on Cloudflare Workers              | Accepted                                  |
| [0002](0002-no-rag.md)                         | No RAG: a small, reviewed, static Scripture collection        | Accepted                                  |
| [0003](0003-bible-editions.md)                 | Bible editions and licensing                                  | Accepted (one owner question open)        |
| [0004](0004-no-database-no-auth.md)            | No database and no accounts for the first release             | Accepted                                  |
| [0005](0005-abuse-and-cost-protection.md)      | Abuse and cost protection                                     | Accepted                                  |
| [0006](0006-reliability-and-security.md)       | Reliability and security hardening                            | Accepted                                  |
| [0007](0007-prayer-categories.md)              | Prayer categories: add exams, relationships, travel/accidents | Proposed (owner confirms the list)        |
| [0008](0008-product-scope-and-releases.md)     | Product scope and releases                                    | Proposed (owner confirms)                 |
| [0009](0009-editorial-content-architecture.md) | Editorial content architecture                                | Proposed (Release 2)                      |
| [0010](0010-wavespeed-provider.md)             | WaveSpeed as the single AI provider                           | Accepted (switched; voice on eleven-v4)   |
| [0011](0011-backend-architecture.md)           | Backend architecture: one Worker, cache only public files     | Proposed (owner approves uptime + deploy) |

Statuses: **Proposed** (waiting for the owner), **Accepted**, **Replaced by #NNNN**.
