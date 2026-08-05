# Data Model — threads-scheduler

Store: Supabase/Postgres. Migrations in [`../migrations/`](../migrations/), applied manually (see README) — no auto-apply script, by design (see decision-log).

## Entity: `threads_account`

| Field | Type | Required | Notes |
|---|---|---|---|
| id | uuid | yes | PK |
| threads_user_id | text | yes | Unique — Meta's user ID for the connected Threads account |
| access_token | text | yes | Long-lived token (~60 day validity). Server-only access via service-role key. |
| token_expires_at | timestamptz | yes | Checked by the cron worker; refreshed within 7 days of expiry |
| created_at | timestamptz | yes | |

Only one row is expected in MVP (single account). `upsertThreadsAccount` uses `threads_user_id` as the conflict key, so reconnecting the same account updates rather than duplicates.

## Entity: `scheduled_post`

| Field | Type | Required | Notes |
|---|---|---|---|
| id | uuid | yes | PK |
| body_text | text | yes | ≤500 chars (Threads text-post limit), enforced in the server action |
| scheduled_at | timestamptz | no | Null for drafts with no send time set yet |
| status | text | yes | `draft` \| `queued` \| `published` \| `failed` |
| published_at | timestamptz | no | Set when status becomes `published` |
| threads_post_id | text | no | Meta's post ID, set on successful publish |
| error_message | text | no | Set when status becomes `failed` |
| created_at | timestamptz | yes | |
| updated_at | timestamptz | yes | Auto-updated via `trg_scheduled_post_updated_at` trigger |

## Entity: `audit_logs`

Standard single-user audit trail (no `user_id`/`workspace_id` — one user). Records `create`/`update`/`delete`/`login`/`logout`/`publish`/`config_change` actions against `scheduled_post` and `threads_account`.

## Entity: `error_logs`

Standard error trail. Stack traces are redacted when `APP_ENV=prod`.

## Relationships

None — `scheduled_post` and `threads_account` are independent tables; the cron worker joins them in application code (fetch the one `threads_account` row, then fetch due `scheduled_post` rows).

## Local storage keys

None. All state lives in Supabase (posts) or an HTTP-only session cookie (`ts_session`, and a short-lived `ts_oauth_state` during the OAuth handshake).
