-- 001_create_threads_account.sql
-- Stores the single connected Threads account's long-lived access token.
-- Server-only access (service-role key) -- never exposed via a public Data API.

CREATE TABLE IF NOT EXISTS threads_account (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  threads_user_id TEXT NOT NULL UNIQUE,
  access_token TEXT NOT NULL,
  token_expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
