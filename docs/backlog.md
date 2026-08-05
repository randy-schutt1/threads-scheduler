# Backlog — threads-scheduler

## Must have (before "Active" status)

- Real Supabase project + migrations applied.
- Real Meta Threads app + OAuth completed against the owner's actual Threads account.
- Cron pinger configured and observed firing a real publish.
- UAT scenarios in `uat-test-plan.md` run for real.

## Should have

- Basic rate limiting on `/api/auth/login`.
- shadcn/ui migration (deferred at scaffold time — see decision-log) if the UI grows past the current 3 pages.
- Calendar-grid view of the queue instead of a flat list.

## Could have

- Image/media attachment support (Threads API supports `IMAGE`/`VIDEO` media types; MVP is TEXT-only).
- `threads_manage_insights` scope + basic like/reply counts in History.

## Won't do now

- Multi-account support.
- Team members / billing / SaaS mechanics.
- Streaks, leaderboards, badges, AI bio generator, post templates — deliberately out of scope, this isn't a BlackTwist clone.
- Bluesky/Instagram/X/LinkedIn crossposting.

## Future backend ideas

- Move the publish worker off an external cron pinger onto Vercel Pro's native fine-grained Cron Jobs if this ever gets deployed with a paid plan.

## Known improvements

- `findDuePosts()` has no upper bound / pagination — fine at personal-use volume, would need a `LIMIT` if this somehow scaled to hundreds of queued posts.
- No retry/backoff on a `failed` post — the owner has to manually re-schedule it. Acceptable for MVP; a "Retry" button would be a small V2 addition.
