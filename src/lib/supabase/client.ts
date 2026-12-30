import { createClient } from "@supabase/supabase-js";

export const DB_SCHEMA = "claude_monitor";

// The browser holds no Supabase key. Reads go to this app's own server
// (src/app/api/data), which adds the private key and only answers this computer.
export function createBrowserClient() {
  return createClient(`${window.location.origin}/api/data`, "no-key-in-the-browser", {
    db: { schema: DB_SCHEMA },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
