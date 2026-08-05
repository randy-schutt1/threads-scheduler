@AGENTS.md

# threads-scheduler — project instructions

Personal, single-user Threads post scheduler. See [README.md](README.md) for setup and [docs/](docs/) for full requirements/design/security/decisions.

## Hard rules for this project

- Never expose the Threads access token (`threads_account.access_token`) to a client component or client-side fetch. All Supabase access goes through `src/lib/*.ts` (`import "server-only"`), used only from Server Components, Server Actions (`src/app/actions.ts`), and Route Handlers.
- Never auto-apply Supabase migrations from a script. `migrations/*.sql` are applied manually via the Supabase SQL editor — see `docs/decision-log.md` for why.
- `/api/cron/publish` auth is a `CRON_SECRET` header, not the passphrase session cookie — don't add the passphrase gate to it, the external pinger has no browser session.
- Keep `src/proxy.ts`'s `PUBLIC_API_PREFIXES`/`PUBLIC_PATHS` in sync with any new route that legitimately needs to bypass the passphrase gate — everything else must stay behind it by default.
