#!/usr/bin/env bash
# Low-res still check: tools/check.sh <compId> <frames,comma,separated> <outPng> [scale]
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
python -c "from pathlib import Path; import sys; sys.path.insert(0,'$REPO'); from tools.video.video_compose import VideoCompose as V; V()._stage_atelier_project(Path('$HERE/index.tsx'), Path('$REPO/remotion-composer'))"
mkdir -p "$REPO/remotion-composer/projects/subtraction/tools" && cp "$HERE/tools/stills.mjs" "$REPO/remotion-composer/projects/subtraction/tools/"
TMP="$(mktemp -d)"
(cd "$REPO/remotion-composer" && REMOTION_BROWSER="${REMOTION_BROWSER:-}" node projects/subtraction/tools/stills.mjs "$TMP" "$1" "$2" "${4:-0.4}" >/dev/null 2>&1)
N=$(ls "$TMP"/*.png | wc -l); COLS=$(( N < 6 ? N : 6 )); ROWS=$(( (N + COLS - 1) / COLS ))
ffmpeg -y -loglevel error -pattern_type glob -i "$TMP/*.png" -vf "scale=270:480,tile=${COLS}x${ROWS}:padding=6:color=gray" -frames:v 1 "$3"
echo "$3 ($N frames)"
