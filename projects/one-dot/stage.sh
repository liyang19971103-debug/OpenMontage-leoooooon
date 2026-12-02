#!/usr/bin/env bash
# Mirror the atelier stager (tools/video/video_compose.py::_stage_atelier_project)
# so `npx remotion studio/still` can be run by hand from remotion-composer/.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
DST="$HERE/../../remotion-composer/projects/one-dot"
mkdir -p "$DST"
cp "$HERE"/*.ts "$HERE"/*.tsx "$DST"/
echo "staged -> $DST"
