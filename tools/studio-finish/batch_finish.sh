#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
for mode in day night; do
 blend="${1:-../finish}/SoulCity-Studio-Polished-$mode.blend"
 blender -b "$blend" -t 8 -P render_finish_backdrop.py -- "$mode" > "backdrop-$mode.log" 2>&1
 blender -b "$blend" -t 8 -P render-curtain-motion.py -- "$mode" 0 72 > "curtain-$mode.log" 2>&1
 blender -b "$blend" -t 8 -P render_curtain_shadows.py -- "$mode" -1 0 6 12 18 24 30 36 42 48 54 60 66 > "shadow-$mode.log" 2>&1
 blender -b "$blend" -t 8 -P render_keylab_motion.py -- "$mode" 0 70 > "keylab-$mode.log" 2>&1
done
