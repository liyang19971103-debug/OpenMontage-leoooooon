#!/bin/bash
# tools/sheet.sh <name> <beats...>  → scratch contact sheet (beats → seconds @100 BPM)
S=/tmp/claude-0/-home-user-OpenMontage-leoooooon/519919b0-faef-54b6-bc5a-9e8f61018762/scratchpad
name=$1; shift; ts=""; for b in "$@"; do ts="$ts $(python3 -c "print(round($b*0.6,3))")"; done
rm -rf $S/$name; NODE_PATH=$(npm root -g) node "$(dirname "$0")/frames.js" $S/$name $ts
n=$#; rows=$(( (n+2)/3 ))
ffmpeg -loglevel error -y -pattern_type glob -i "$S/$name/*.png" -vf "scale=640:-1,tile=3x${rows}:padding=4:color=gray" -frames:v 1 $S/$name.png && echo $S/$name.png
