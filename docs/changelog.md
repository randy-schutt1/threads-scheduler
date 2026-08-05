# Changelog

All notable changes to this app are documented here. Newest first.

---

## 1.0.0 - 2026-08-04

### Added
- Initial build: passphrase-gated composer + scheduler for Threads posts.
- Threads OAuth connect flow (`/api/threads/authorize`, `/api/threads/callback`).
- Composer with live character count, draft/schedule actions.
- Queue view (edit/delete before publish) and History view (published/failed with error detail).
- `/api/cron/publish` — secret-header-protected publish worker with automatic long-lived token refresh.
- Supabase migrations for `threads_account`, `scheduled_post`, `audit_logs`, `error_logs`.
- `/api/health` endpoint, Settings page showing connection + environment status.
- README, requirements, design-brief, data-model, security, decision-log, qa-checklist, uat-test-plan, backlog docs.
- `start.sh` launcher, `.env.example`, Forge Portal wiring snippets.

### Deferred (must address before next maturity step)
- Real end-to-end UAT against a live Supabase project and the owner's actual Threads account (requires the owner's own OAuth login — an agent can't do this).
- shadcn/ui was not installed (hand-rolled Tailwind components used instead) — see decision-log.
- No Vercel/production deployment yet — this app has only been run and verified locally.
