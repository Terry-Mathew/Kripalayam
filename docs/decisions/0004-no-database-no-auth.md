# 0004 — No database and no accounts for the first release

**Status:** Accepted · 2026-12-02

## Decision

The first release has no database, no user accounts, and no login.

## Why

- **Privacy by design.** A person's need is sensitive (illness, grief, relationships). If it is never stored, it can never leak. `AGENTS.md` already requires this.
- **Nothing to store.** A prayer is written, read and listened to in one visit. Language and tradition preferences live in the browser's own storage.
- **Abuse is handled without accounts.** Turnstile and rate limits ([0005](0005-abuse-and-cost-protection.md)) do what login would do for cost protection.
- **Less to build and secure.** No password resets, no session bugs, no data-protection requests, no backups.

## What would trigger adding them

| Feature request                | Needs                                      | Likely choice (decide then, in a new record) |
| ------------------------------ | ------------------------------------------ | -------------------------------------------- |
| Save favourite prayers         | Accounts + storage, or device-only storage | Device-only first (IndexedDB), no server     |
| Prayer reminders / daily verse | Push subscription storage                  | Cloudflare D1 or KV                          |
| Paid tier / donations          | Payment provider + accounts                | Stripe Checkout + an auth provider           |
| Usage counting per person      | Accounts                                   | Only if anonymous limits stop working        |

Any of these needs a privacy review before it is built. Saving prayer text on a server would change the privacy promise.
