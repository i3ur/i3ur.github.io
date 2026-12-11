#!/usr/bin/env bash
# Rebuild index.html from content/ and serve the site locally.
# Usage: tools/start.sh [port]   (default 8000)
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${1:-8000}"
node tools/conduit/build.mjs
URL="http://localhost:$PORT/"
echo "Serving $URL (Ctrl+C to stop)"
(sleep 1 && { open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null || true; }) &
exec python3 -m http.server "$PORT" --bind 127.0.0.1
