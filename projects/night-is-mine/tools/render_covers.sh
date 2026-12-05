#!/usr/bin/env bash
# Render the 3:4 / 4:3 publish covers to covers/ (PNG + JPG).
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
bash "$HERE/tools/stage.sh" >/dev/null
mkdir -p "$HERE/covers"
cd "$REPO/remotion-composer"
for id in A_face B_window C_cantsleep; do for r in 3x4 4x3; do
  npx remotion still projects/night-is-mine/index.tsx "${id/_/-}-$r" "$HERE/covers/${id}_${r}.png" \
    --public-dir="$HERE/public" ${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER} ${REMOTION_GL:+--gl=$REMOTION_GL} >/dev/null
  ffmpeg -loglevel error -y -i "$HERE/covers/${id}_${r}.png" -q:v 2 "$HERE/covers/${id}_${r}.jpg"
  echo "covers/${id}_${r}.png"
done; done
