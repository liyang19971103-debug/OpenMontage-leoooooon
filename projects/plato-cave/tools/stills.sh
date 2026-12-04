#!/usr/bin/env bash
# Low-res contact sheet: tools/stills.sh <frames,comma,separated> <out.png> [compId] [scale] [cols]
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
python -c "from pathlib import Path; import sys; sys.path.insert(0,'$REPO'); from tools.video.video_compose import VideoCompose as V; V()._stage_atelier_project(Path('$HERE/index.tsx'), Path('$REPO/remotion-composer'))"
mkdir -p "$REPO/remotion-composer/projects/plato-cave/tools" && cp "$HERE/tools/stills.mjs" "$REPO/remotion-composer/projects/plato-cave/tools/"
TMP="$(mktemp -d)"
(cd "$REPO/remotion-composer" && REMOTION_BROWSER="${REMOTION_BROWSER:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}" node projects/plato-cave/tools/stills.mjs "$TMP" "${3:-Cave}" "$1" "${4:-0.4}" >"$TMP/log.txt" 2>&1) || { tail -30 "$TMP/log.txt"; exit 1; }
N=$(ls "$TMP"/*.png | wc -l); COLS=${5:-6}; COLS=$(( N < COLS ? N : COLS )); ROWS=$(( (N + COLS - 1) / COLS ))
ffmpeg -y -loglevel error -pattern_type glob -i "$TMP/*.png" -vf "scale=270:480,tile=${COLS}x${ROWS}:padding=6:color=gray" -frames:v 1 "$2"
echo "$2 ($N frames)"
