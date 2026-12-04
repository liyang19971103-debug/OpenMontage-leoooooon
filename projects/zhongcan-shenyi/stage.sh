#!/usr/bin/env bash
# Mirror tools/video/video_compose.py::_stage_atelier_project so `npx remotion studio/still/render` works by hand.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
DST="$HERE/../../remotion-composer/projects/zhongcan-shenyi"
mkdir -p "$DST/scenes"
cp "$HERE"/*.ts "$HERE"/*.tsx "$DST"/
cp "$HERE"/scenes/*.tsx "$DST"/scenes/
echo "staged -> $DST"
