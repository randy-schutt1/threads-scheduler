# Requirements — threads-scheduler

## App summary

A personal, single-user web app for composing Threads posts and scheduling them to auto-publish at a chosen time via Meta's Threads API.

## Problem statement

Manually posting to Threads at specific times requires being at the keyboard at that moment. There was no tool in this workspace to queue a post now and have it publish later.

## Goals

- Compose a Threads post and schedule it for a specific future time.
- Have it actually publish on time without a person clicking anything at that moment.
- See what's queued, what's published, and what failed (with a reason).

## Non-goals

- Multi-account / multi-tenant support.
- Team seats, billing, or any SaaS mechanics.
- Crossposting to Bluesky/Instagram/X/LinkedIn.
- Analytics beyond publish success/failure.
- AI-generated content, templates, or gamification (streaks/leaderboards).

## Target user

The owner (single user), personally, for their own Threads account.

## User stories

- As the owner, I want to write a post and pick a send time, so it publishes without me needing to be online at that moment.
- As the owner, I want to see everything currently queued, so I can edit or cancel before it goes out.
- As the owner, I want to see what published and what failed (with why), so I can retry or fix a broken post.
- As the owner, I want the app behind a passphrase, so a random visitor to the URL can't reach my composer or publish token.

## Functional requirements

- FR-001: The user can log in with a shared passphrase (no accounts).
- FR-002: The user can connect their Threads account via OAuth (one account at a time).
- FR-003: The user can compose a post (text only, ≤500 chars) and save it as a draft or schedule it for a future time.
- FR-004: The user can edit or delete a draft or queued post before it publishes.
- FR-005: A cron-triggered endpoint publishes any queued post whose scheduled time has passed.
- FR-006: The user can see a history of published and failed posts, with the failure reason shown.
- FR-007: The long-lived Threads token is refreshed automatically before it expires.

## Non-functional requirements

- NFR-001: The app must not expose the Threads access token to the browser.
- NFR-002: The app must run locally via `./start.sh` with only `.env` configured.
- NFR-003: The publish worker must be idempotent-safe enough that a failed post doesn't silently disappear — it must land in `failed` with an error message, never just vanish.
- NFR-004: Usable on both desktop and mobile widths.

## Data requirements

See [data-model.md](./data-model.md).

## Security requirements

See [security.md](./security.md).

## MVP / V2 / Future / Out of scope

**MVP** — everything under Functional requirements above.

**V2**
- Image/media attachment support.
- Calendar-grid view of the queue (currently a flat list).

**Future**
- Basic analytics (likes/replies count pulled via `threads_manage_insights`).
- Multiple connected accounts.

**Out of scope**
- Anything resembling BlackTwist's community/gamification features (streaks, leaderboards, badges) — deliberately excluded, this is a personal tool, not a product.
