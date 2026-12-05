#!/bin/bash
# Render covers/*.png + *.jpg.  Optional: BROWSER=<chrome binary>
set -e
PROJ="$(cd "$(dirname "$0")/../.." && pwd)"
REPO="$(cd "$PROJ/../.." && pwd)"
cp "$PROJ/covers/src/render_covers.mjs" "$REPO/remotion-composer/.covers-btc.mjs"
cd "$REPO/remotion-composer" && PROJ="$PROJ" node .covers-btc.mjs
