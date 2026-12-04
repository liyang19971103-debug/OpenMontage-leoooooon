#!/usr/bin/env bash
# Copy the project's source into remotion-composer/projects/night-is-mine (the bundler needs node_modules above it).
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
DST="$REPO/remotion-composer/projects/night-is-mine"
rm -rf "$DST"; mkdir -p "$DST/lib" "$DST/scenes"
cp "$HERE"/*.tsx "$HERE/timeline.json" "$DST/"
cp "$HERE"/lib/*.ts* "$DST/lib/"; cp "$HERE"/scenes/*.tsx "$DST/scenes/"
cp "$HERE/tools/stills.mjs" "$REPO/remotion-composer/stills-night.mjs"
echo "staged -> $DST"
