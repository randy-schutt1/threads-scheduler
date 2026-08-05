# Release Notes

## v1.0.0 — 2026-08-04

### Summary

Initial build of threads-scheduler: a personal Threads post composer and scheduler, built as a standalone companion to `brightwave-threads-growth-operator` (which deliberately cannot publish — see that repo's ADR-023).

### New Features

- Compose and schedule Threads posts; auto-publish via a secret-protected cron endpoint.
- Passphrase login gate.
- Threads OAuth connect flow with automatic long-lived token refresh.
- Queue (edit/delete before publish) and History (published/failed with error detail) views.

### Known Issues

- Not yet tested against a real Supabase project or a real Threads account — needs the owner's own credentials and OAuth login to complete.
- No production deployment yet (local-only so far).

### Testing Completed

- Clean `next build`.
- Auth-gate redirect/401 behavior verified via curl.
- Cron endpoint secret-header rejection verified via curl.
- `/api/health` response verified.

### Setup Notes

See [README.md](../README.md) "How to run locally" — needs a Supabase project, migrations applied, a Meta Threads app, and a free external cron pinger (e.g. cron-job.org).

### Next Recommended Improvements

- Run the full UAT plan in `uat-test-plan.md` with real credentials.
- Decide whether/when to deploy (Vercel) — deliberately not done yet per the approved build plan (remote/hard-to-reverse action requiring separate confirmation).
