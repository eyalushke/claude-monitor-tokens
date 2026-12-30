-- Only the private (service role) key may read this data. The dashboard runs on
-- your own computer and reads through its local server, so the public key and
-- signed-in accounts of the same Supabase project need no access.
-- Safe to run more than once.
BEGIN;

REVOKE ALL ON ALL TABLES IN SCHEMA claude_monitor FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA claude_monitor REVOKE ALL ON TABLES FROM anon, authenticated;
REVOKE USAGE ON SCHEMA claude_monitor FROM anon, authenticated;

DROP POLICY IF EXISTS "Allow read access" ON claude_monitor.sessions;
DROP POLICY IF EXISTS "Allow read access" ON claude_monitor.messages;
DROP POLICY IF EXISTS "Allow read access" ON claude_monitor.daily_aggregates;
DROP POLICY IF EXISTS "Allow read access" ON claude_monitor.tool_daily_aggregates;
DROP POLICY IF EXISTS "Allow read access" ON claude_monitor.rate_limit_events;
DROP POLICY IF EXISTS "Allow read access" ON claude_monitor.sync_state;

COMMIT;

-- Check. Expected: 0.
SELECT COUNT(*) AS tables_still_open
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE n.nspname = 'claude_monitor'
   AND c.relkind IN ('r', 'p', 'v', 'm')
   AND (has_table_privilege('anon', c.oid, 'SELECT') OR has_table_privilege('authenticated', c.oid, 'SELECT'));
