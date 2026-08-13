-- 003_create_audit_logs.sql
-- Single-user app: no workspace_id / user_id column needed.

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,          -- create | update | delete | login | logout | publish | config_change
  entity_type TEXT,
  entity_id TEXT,
  old_value TEXT,                -- JSON string
  new_value TEXT,                -- JSON string
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action, created_at DESC);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
