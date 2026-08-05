# Security — threads-scheduler

## Secrets handling

All secrets live in `.env` (gitignored). `.env.example` has placeholders only. Secrets used: `APP_PASSPHRASE`, `AUTH_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `THREADS_APP_SECRET`, `CRON_SECRET`.

## API key / token handling

- The Threads long-lived access token is stored **server-side only**, in the `threads_account` table, read only through the Supabase service-role client (`src/lib/supabase.ts`, marked `import "server-only"`). It is never sent to the browser — no client component ever fetches or renders it.
- `SUPABASE_SERVICE_ROLE_KEY` bypasses Row Level Security. It's used because this app has exactly one trusted server process and no client-side Supabase calls at all (everything goes through Server Components / Server Actions / Route Handlers).

## Auth model

Single shared passphrase, no user accounts (this is explicitly a single-user tool). `checkPassphrase()` compares with `crypto.timingSafeEqual` to avoid timing attacks. On success, a signed session cookie (`ts_session`, HMAC-SHA256 over an issued-at timestamp, key = `AUTH_SECRET`) is set, `httpOnly`, `sameSite=lax`, `secure` in prod. `src/proxy.ts` (Next's middleware/proxy convention) gates every route except `/login`, `/api/auth/login`, `/api/threads/callback`, `/api/health`, and `/api/cron/*`.

**Why those four are public:**
- `/login` and `/api/auth/login` — obviously, or no one could log in.
- `/api/threads/callback` — Meta redirects the browser here after OAuth; it's protected by its own `state` parameter check (a random value set in a short-lived cookie before redirecting to Meta), not the passphrase session.
- `/api/health` — standard health-check convention is unauthenticated so monitoring tools can hit it.
- `/api/cron/*` — hit by an external cron pinger with no browser session; protected instead by a `CRON_SECRET` compared via `timingSafeEqual` against an `x-cron-secret` header.

## Threads OAuth

- `THREADS_APP_SECRET` never leaves the server (used only in `src/lib/threads.ts` token-exchange calls).
- OAuth `state` param is a random 16-byte hex value stored in a 10-minute, httpOnly cookie and checked on callback — mitigates CSRF on the OAuth flow.
- Long-lived token is refreshed automatically by the cron route when within 7 days of expiry.

## Frontend/backend boundary

No Supabase client is ever created in a `"use client"` file. All DB access happens through `src/lib/posts.ts`, imported only by Server Components, Server Actions (`src/app/actions.ts`), and Route Handlers.

## Known security limitations

- Single shared passphrase, not per-request MFA — acceptable for a single-user personal tool, not acceptable if this were ever exposed to more than one person.
- `CRON_SECRET` is a static shared secret sent as a plain header over HTTPS — fine for this threat model (a pinger hitting a low-value publish-trigger endpoint), would need rotation/HMAC-per-request for anything higher stakes.
- No rate limiting on `/api/auth/login` — a determined attacker could brute-force the passphrase. Acceptable for MVP given passphrase length is the user's choice; flagged in backlog if this ever needs hardening.

## Future security recommendations

- Add basic rate limiting on `/api/auth/login`.
- Consider Vercel deployment protection as a second layer once deployed (not required locally).
