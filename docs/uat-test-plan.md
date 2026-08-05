# UAT Test Plan — threads-scheduler

App Name: threads-scheduler
Version: 1.0.0
Tester: Randy Schutt (owner)
Test Date: _pending — requires real Supabase project + Meta Threads app credentials_

## Purpose

Confirm the app actually schedules and publishes a real Threads post end-to-end, not just that the code builds.

## Pre-Test Setup

- Browser: any modern browser
- Device: desktop + one mobile-width check
- Local URL: `http://localhost:3032`
- Required setup: real `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`, migrations applied, real `THREADS_APP_ID`/`THREADS_APP_SECRET`, a cron pinger pointed at `/api/cron/publish` with `CRON_SECRET`
- Required test data: none pre-loaded — the composer creates it

## Test Scenarios

| ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| UAT-001 | Launch app | `./start.sh`, visit `http://localhost:3032` | Redirects to `/login` | Pending |
| UAT-002 | Log in | Enter correct `APP_PASSPHRASE` | Redirected to `/`, session persists on reload | Pending |
| UAT-003 | Wrong passphrase | Enter incorrect passphrase | "Incorrect passphrase" shown, not logged in | Pending |
| UAT-004 | Connect Threads account | Settings → Connect Threads account → complete Meta OAuth | Redirected back with "connected successfully", account row shown | Pending |
| UAT-005 | Save a draft | Compose page, type text, click "Save draft" | Appears under Drafts, no scheduled time | Pending |
| UAT-006 | Schedule a post | Compose, type text, pick a time 2 minutes out, click "Schedule" | Appears under Queued with correct local time | Pending |
| UAT-007 | Edit a queued post | Click Edit on a queued post, change text, save | Updated text shown, still queued | Pending |
| UAT-008 | Delete a post | Click Delete | Post disappears from the list | Pending |
| UAT-009 | Real publish | Wait for the scheduled time + cron pinger interval | Post appears on the real Threads profile; moves to History as "published" with a Threads post ID | Pending |
| UAT-010 | Failure path | Schedule a post while the connected token is deliberately invalid | Post lands in History as "failed" with a readable error message, not silently dropped | Pending |
| UAT-011 | Mobile layout | Open at 375px width | Composer, queue, and nav remain usable, no horizontal scroll | Pending |
| UAT-012 | Log out | Click "Log out" | Redirected to `/login`, session cookie cleared, `/` now redirects to login again | Pending |

## Bugs Found

None yet — pending real-credential test pass.

## Final UAT Decision

- [ ] Approved
- [ ] Approved with minor issues
- [ ] Not approved
- [x] Needs rework — pending owner-run pass with real Supabase + Threads credentials (this agent cannot complete Meta's OAuth login itself)

## Notes

Code-level verification already done by the builder: clean `next build`, auth-gate redirect behavior, `/api/cron/publish` secret rejection, and `/api/health` response — all confirmed via curl against a placeholder `.env` (2026-08-04). What's left requires the owner's own Threads login and a live Supabase project.
