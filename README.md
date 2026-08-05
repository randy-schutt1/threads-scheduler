# threads-scheduler

Personal Threads post composer and scheduler. Write a post, pick a send time, it auto-publishes via Meta's Threads API. Single-user, passphrase-gated, no accounts.

---

## Purpose

Threads has no native "schedule for later." This app queues posts locally and fires the actual publish call at the chosen time via a cron-triggered endpoint. It's a standalone companion to [`brightwave-threads-growth-operator`](../../brightwave-threads-growth-operator), which handles content *planning* but is deliberately incapable of publishing (see that repo's `ADR-023`) — this app is where the actual "send it" step lives.

## How to run locally

```bash
cd apps/threads-scheduler
npm install
cp .env.example .env              # fill in real values, see below
# Apply migrations/*.sql to your Supabase project (SQL editor, or supabase CLI) --
# there is no auto-apply script by design (see docs/decision-log.md)
npm run seed                      # optional: creates a sample draft + queued post
./start.sh
```

Visit `http://localhost:3032`, log in with your `APP_PASSPHRASE`.

## One-time setup

1. **Supabase**: create a project (or use an existing one, in its own schema), apply the 4 files in `migrations/` in order via the SQL editor. Copy `SUPABASE_URL` and the **service role** key (not the anon key) into `.env`.
2. **Meta Threads API**: create a Meta Developer app, add the Threads product, set the OAuth redirect URI to `http://localhost:3032/api/threads/callback`. Copy the Threads App ID/Secret into `.env`. Development mode is enough for posting from your own account — no App Review needed.
3. **Passphrase + secrets**: set `APP_PASSPHRASE` to whatever you'll type to log in. Generate `AUTH_SECRET` and `CRON_SECRET` with `openssl rand -hex 32` each.
4. **Connect your Threads account**: once the app is running, go to Settings → "Connect Threads account" and complete the Meta login.
5. **Cron pinger** (makes scheduled posts actually fire): sign up at a free service like [cron-job.org](https://cron-job.org), point it at `POST https://<your-deployed-url>/api/cron/publish` every 5 minutes, with header `x-cron-secret: <your CRON_SECRET>`. Locally, you can also just `curl` that endpoint manually to test.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `APP_NAME` / `APP_VERSION` / `APP_ENV` | yes | Identity + `local`/`dev`/`prod` |
| `PORT` | yes | Must match the Forge Portal `launcher.js` entry (3032) |
| `APP_PASSPHRASE` | yes | Passphrase typed at `/login` |
| `AUTH_SECRET` | yes | HMAC key for the session cookie |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | yes | Server-only DB access |
| `THREADS_APP_ID` / `THREADS_APP_SECRET` | yes | From the Meta App Dashboard |
| `THREADS_REDIRECT_URI` | yes | Must exactly match what's configured in the Meta app |
| `CRON_SECRET` | yes | Header the cron pinger sends to authorize publish triggers |

## Port

This app uses port **3032**. See `forge/portfolio/forge-portal/launcher.js` for the full registry.

## Database

- **Type**: Supabase / Postgres
- **Migrations**: in `migrations/`, applied manually via the Supabase SQL editor (or `supabase db execute`) — deliberately no auto-apply script, so schema changes to a live project stay a visible, deliberate action
- **Schema reset**: drop the 4 tables and re-apply migrations + `npm run seed`

## Authentication

Single shared passphrase (`AUTH_MODE` is effectively fixed to this — no accounts). See `docs/security.md` for the full threat model and why the OAuth callback, health check, and cron endpoints are exempt from the gate.

## Data classification

**Classification: Personal.** This app holds a live Threads publish token and drafts of unpublished posts. Don't share screenshots of the Settings or Compose pages.

## Integrations

### Meta Threads API
- **Purpose**: publish posts, OAuth account connection, token refresh
- **Auth method**: OAuth 2.0, long-lived token stored server-side (never in the client)
- **Data pulled**: none beyond the OAuth user ID
- **Data pushed**: post text, on publish
- **Sync frequency**: on-demand publish, triggered by the cron pinger every ~5 minutes
- **Failure behavior**: post status becomes `failed` with the API's error message stored — never silently dropped

### Supabase
- **Purpose**: canonical store for queued/published posts and the connected account's token
- **Auth method**: service-role key, server-only
- **Sync frequency**: real-time (every request)
- **Failure behavior**: `/api/health` reports `degraded` if the DB is unreachable

## Known limitations

- Text-only posts for MVP — no image/video attachment yet (Threads API supports it, just not wired up).
- Single Threads account only.
- No retry button on a failed post yet — re-schedule it manually.
- Relies on a third-party cron pinger rather than a built-in scheduler (see `docs/decision-log.md` for why).

## Maturity

- **Status**: Prototype — code-complete and locally verified (auth gate, health check, cron secret check all confirmed via curl), but not yet run end-to-end against a real Supabase project or a real Threads account. See `docs/uat-test-plan.md`.
- **Forge Portal entry**: `forge/portfolio/forge-portal/launcher.js` → `PROJECTS['threads-scheduler']`
- **Forge Portal card**: `forge/portfolio/forge-portal/src/data/forges.js`, under Amanah Capital Forge

## Docs

- [requirements.md](docs/requirements.md)
- [design-brief.md](docs/design-brief.md)
- [data-model.md](docs/data-model.md)
- [security.md](docs/security.md)
- [decision-log.md](docs/decision-log.md)
- [qa-checklist.md](docs/qa-checklist.md)
- [uat-test-plan.md](docs/uat-test-plan.md)
- [backlog.md](docs/backlog.md)
- [changelog.md](docs/changelog.md)
- [release-notes.md](docs/release-notes.md)
