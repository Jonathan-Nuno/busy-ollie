#!/bin/bash
# gifs.sh [name,name]: draws the GIFs of the readme anew into docs, all of them or only these. It needs Node 22.18 or later, and Python with Pillow 10.1 or later (PYTHON says which).
set -euo pipefail
cd "$(dirname "$0")/.."
films=$(mktemp)
trap 'rm -f "$films"' EXIT
node tools/gifs.mjs "$films" "$@"
"${PYTHON:-python3}" tools/gifs.py "$films" docs
