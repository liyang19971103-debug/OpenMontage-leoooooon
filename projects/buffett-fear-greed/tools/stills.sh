#!/bin/bash
# Self-check: render a few low-res stills (no video). Usage: tools/stills.sh OUTDIR frame1 frame2 ...
set -e
PROJ="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$PROJ/../.." && pwd)"
STAGE="$REPO/remotion-composer/projects/buffett-fear-greed"
OUT="$1"; shift
mkdir -p "$STAGE/lib" "$STAGE/scenes" "$OUT"
rm -rf "$STAGE/lib" "$STAGE/scenes"; mkdir -p "$STAGE/lib" "$STAGE/scenes"
cp "$PROJ"/lib/*.ts* "$STAGE/lib/"; cp "$PROJ"/scenes/*.tsx "$STAGE/scenes/"
cp "$PROJ"/*.tsx "$STAGE/"
cd "$REPO/remotion-composer"
for fr in "$@"; do
  npx remotion still "projects/buffett-fear-greed/index.tsx" BuffettFearGreed "$OUT/f$(printf %04d $fr).jpg" \
    --frame=$fr --scale=${SCALE:-0.5} --public-dir="$PROJ/public" --image-format=jpeg --log=error --browser-executable=${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell} ${PROPS:+--props="$PROPS"}
done
