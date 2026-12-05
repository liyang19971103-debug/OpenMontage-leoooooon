#!/bin/bash
# Self-check: bundle once, render low-res stills.  tools/stills.sh OUTDIR frame1 frame2 ...
# Env: SCALE (default 0.4), BROWSER (optional Chrome/Chromium binary)
set -e
PROJ="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$PROJ/../.." && pwd)"
cp "$PROJ/tools/stills.mjs" "$REPO/remotion-composer/.stills-btc.mjs"
cd "$REPO/remotion-composer"
PROJ="$PROJ" node .stills-btc.mjs "$@"
