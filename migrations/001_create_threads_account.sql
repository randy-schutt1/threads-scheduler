-- 001_create_threads_account.sql
-- Stores the single connected Threads account's long-lived access token.
-- Server-only access (service-role key) -- never exposed via a public Data API.
--
-- This project's public schema is auto-exposed via PostgREST to any holder of
-- the anon key (confirmed 2026-08-07 against ormfsdywuacyzsbixzrj -- 27 other
-- tables from unrelated apps are readable that way). RLS with zero policies
-- below is a hard default-deny for anon/authenticated roles; service_role
-- (what this app uses) bypasses RLS entirely, so nothing functional changes.

CREATE TABLE IF NOT EXISTS threads_account (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  threads_user_id TEXT NOT NULL UNIQUE,
  access_token TEXT NOT NULL,
  token_expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE threads_account ENABLE ROW LEVEL SECURITY;
