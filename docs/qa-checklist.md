# QA Checklist — threads-scheduler

## Launch

- [x] App builds cleanly (`next build`, verified 2026-08-04).
- [x] `/login`, `/` (redirects when unauthenticated), `/api/health` all respond correctly against a placeholder `.env`.
- [ ] README launch instructions verified against a real Supabase project + real Threads app credentials (pending owner setup — see README).

## Navigation

- [x] Compose / History / Settings / Log out links present in nav.
- [ ] All links manually clicked through with a real session (pending real Supabase creds).

## UI

- [ ] Desktop layout checked visually.
- [ ] Mobile layout checked visually (resize to 375px width).
- [x] Empty states present (queue, drafts, history).
- [x] Error state present (failed publish shows `error_message`; login shows "Incorrect passphrase").
- [x] Loading state: N/A — pages are server-rendered, no client loading spinners in MVP.

## Functionality

- [ ] Compose → Save draft → appears under Drafts.
- [ ] Compose → Schedule → appears under Queued with correct time.
- [ ] Edit a queued post → change persists.
- [ ] Delete a post → disappears from list.
- [ ] `/api/cron/publish` with correct `CRON_SECRET` actually publishes a due post to a real Threads account.
- [ ] Failed publish (e.g. expired token) lands in `failed` with a readable `error_message`, not silently dropped.
- [ ] Token refresh fires within 7 days of `token_expires_at` (verified 2026-08-04: `maybeRefreshToken()` logic present in `/api/cron/publish`; not yet observed against a real 60-day token).

## Security

- [x] No hardcoded API keys — verified by reading all `src/lib/*.ts`.
- [x] `.env` is gitignored; `.env.example` has placeholders only (verified `.gitignore` includes `.env*` with `!.env.example`).
- [x] `/api/cron/publish` rejects requests with no/wrong `x-cron-secret` header (verified via curl 2026-08-04: 401 for missing/wrong secret).
- [x] All protected routes redirect to `/login` (or 401 for API routes) when unauthenticated (verified via curl 2026-08-04).
- [x] Threads access token never appears in any client component or client-side fetch (verified by code review — only `src/lib/*.ts` server-only files touch it).

## Browser

- [ ] Console checked for errors with a real session (pending real Supabase creds).
- [x] No missing static assets in build output.

## Outstanding before "Active" maturity status

The items above marked `[ ]` require real Supabase + Threads API credentials, which only the owner can provision (OAuth requires a real login). See README "How to run locally" and the Meta setup runbook the owner already has. Until then this app is `Prototype` status — code-complete, unverified against live services.
