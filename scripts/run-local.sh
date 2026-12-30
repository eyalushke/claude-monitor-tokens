#!/bin/bash
# Collects the latest usage and opens the dashboard on this computer only.
# Usage: npm run local          (stop with Ctrl+C)
set -u
cd "$(dirname "$0")/.." || exit 1
PORT="${PORT:-3939}"
URL="http://localhost:${PORT}"

if [ ! -f .env.local ]; then
  echo "ERROR: .env.local is missing. Copy .env.local.example to .env.local and fill in the two Supabase values."
  exit 1
fi
chmod 600 .env.local

if [ ! -d node_modules ]; then
  echo "Installing packages (first run only)..."
  npm install --no-audit --no-fund || exit 1
fi

echo "Collecting usage..."
python3 scripts/ingest.py || echo "WARNING: collecting failed (see above). The dashboard will show the data from the last sync."

echo "Building the dashboard..."
npx next build || exit 1

# Open the browser once the server answers
(
  for _ in $(seq 1 30); do
    if curl -s -o /dev/null "$URL"; then
      command -v open >/dev/null && open "$URL"
      exit 0
    fi
    sleep 1
  done
) &

echo "Dashboard: $URL  (only this computer can open it; Ctrl+C stops it)"
exec npx next start -H localhost -p "$PORT"
