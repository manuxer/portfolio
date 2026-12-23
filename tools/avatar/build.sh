#!/usr/bin/env bash
# Rebuilds the avatar's images and mesh from src/assets/hero-character.webp. Takes about 20 seconds.
# Needs Python 3 with numpy, scipy, pillow and opencv-python-headless; set PYTHON to choose which Python runs.
# Usage: tools/avatar/build.sh [folder that keeps the check images]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../.." && pwd)"
python="${PYTHON:-python3}"
export PYTHONDONTWRITEBYTECODE=1

if [ $# -gt 0 ]; then
  work="$1"
  mkdir -p "$work"
else
  work="$(mktemp -d)"
  trap 'rm -rf "$work"' EXIT
fi

"$python" "$here/layers.py" "$repo/src/assets/hero-character.webp" "$work"
"$python" "$here/depth.py" "$here/landmarks.json" "$work/layers.npz" "$work"
"$python" "$here/eyes.py" "$work/layers.npz" "$work"
"$python" "$here/atlas.py" "$work" "$repo/src/assets/hero" "$repo/src/components/avatar/data.ts"
"$python" "$here/still.py" "$work/layers.npz" "$repo/src/assets/hero"
