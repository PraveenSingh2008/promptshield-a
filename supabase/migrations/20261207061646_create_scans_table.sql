/*
# Create scans table for PromptShield

1. New Tables
- `scans`
  - `id` (uuid, primary key)
  - `content` (text, not null) - the prompt/LLM output that was scanned
  - `verdict` (text, not null) - one of: safe, suspicious, malicious
  - `risk_score` (integer, not null) - 0-100 risk score
  - `findings` (jsonb, not null, default '[]') - array of detection findings (rule id, category, severity, excerpt, description)
  - `created_at` (timestamp)

2. Security
- Enable RLS on `scans`.
- Grant SELECT, INSERT, DELETE to `anon` + `authenticated` so the Data API can reach the table.
- Allow anon + authenticated CRUD because this is a single-tenant, no-sign-in app and scan history is intentionally shared.
*/

CREATE TABLE IF NOT EXISTS scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  verdict text NOT NULL CHECK (verdict IN ('safe', 'suspicious', 'malicious')),
  risk_score integer NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  findings jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE scans ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON scans TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_scans" ON scans;
CREATE POLICY "anon_select_scans" ON scans
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_scans" ON scans;
CREATE POLICY "anon_insert_scans" ON scans
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_scans" ON scans;
CREATE POLICY "anon_delete_scans" ON scans
FOR DELETE TO anon, authenticated USING (true);
