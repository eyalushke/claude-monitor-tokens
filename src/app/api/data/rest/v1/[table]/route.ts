import "server-only";
import { isLocalRequest } from "@/lib/local-only";

// Read-only access to the dashboard's own tables, for the browser on this
// computer. The private key stays on the server.

const SCHEMA = "claude_monitor";
const TABLES = new Set([
  "daily_aggregates",
  "messages",
  "rate_limit_events",
  "sessions",
  "sync_state",
  "tool_daily_aggregates",
]);

export async function GET(request: Request, { params }: { params: Promise<{ table: string }> }) {
  if (!isLocalRequest(request.headers)) {
    return Response.json({ message: "This dashboard only answers on the computer it runs on" }, { status: 403 });
  }

  const { table } = await params;
  if (!TABLES.has(table)) {
    return Response.json({ message: "Unknown table" }, { status: 404 });
  }

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("[data] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set in .env.local");
    return Response.json({ message: "Supabase is not configured" }, { status: 503 });
  }

  try {
    const target = new URL(`/rest/v1/${table}`, url);
    target.search = new URL(request.url).search;
    const upstream = await fetch(target, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Accept-Profile": SCHEMA },
      cache: "no-store",
    });
    if (!upstream.ok) console.error(`[data] ${table}: Supabase answered ${upstream.status}`);
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error(`[data] ${table}: ${err instanceof Error ? err.message : "request failed"}`);
    return Response.json({ message: "Supabase could not be reached" }, { status: 502 });
  }
}
