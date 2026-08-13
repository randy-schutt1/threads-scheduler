-- 002_create_scheduled_post.sql
-- See 001's header note on RLS: this project's public schema is shared with
-- other apps and auto-exposed via PostgREST, so RLS + zero policies below is
-- required to keep this table private to the service-role key.

CREATE TABLE IF NOT EXISTS scheduled_post (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  body_text TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ,               -- null for drafts with no send time yet
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'queued', 'published', 'failed')),
  published_at TIMESTAMPTZ,
  threads_post_id TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scheduled_post_status_time
  ON scheduled_post(status, scheduled_at);

ALTER TABLE scheduled_post ENABLE ROW LEVEL SECURITY;

-- Namespaced function name -- this is a shared multi-app Supabase project;
-- a generic "set_updated_at" would silently overwrite another app's function
-- of the same name via CREATE OR REPLACE, and could break its triggers.
CREATE OR REPLACE FUNCTION threads_scheduler_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_scheduled_post_updated_at ON scheduled_post;
CREATE TRIGGER trg_scheduled_post_updated_at
  BEFORE UPDATE ON scheduled_post
  FOR EACH ROW EXECUTE FUNCTION threads_scheduler_set_updated_at();
