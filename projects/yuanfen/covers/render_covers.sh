#!/bin/bash
# Render the 6 publish covers (A/B/C × 3:4 / 4:3) from covers/Cover.tsx into covers/*.png + .jpg
#   bash projects/yuanfen/covers/render_covers.sh [chrome-binary]
set -e
REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
PROJ="$REPO/projects/yuanfen"
STAGE="$REPO/remotion-composer/projects/yuanfen"
mkdir -p "$STAGE"
rm -rf "$STAGE"/*
(cd "$PROJ" && cp -r *.tsx lib scenes covers "$STAGE/")
cd "$REPO/remotion-composer"
for v in A B C; do for a in 3x4 4x3; do
  id="Cover$v-$a"; name=$(case $v in A) echo A_bridge_burn;; B) echo B_board_thread;; C) echo C_shizairenwei;; esac)
  npx remotion still projects/yuanfen/index.tsx "$id" "$PROJ/covers/${name}_$a.png" --public-dir="$PROJ/public" ${1:+--browser-executable="$1"} --log=error
  ffmpeg -y -loglevel error -i "$PROJ/covers/${name}_$a.png" -q:v 2 "$PROJ/covers/${name}_$a.jpg"
  echo "rendered ${name}_$a"
done; done
