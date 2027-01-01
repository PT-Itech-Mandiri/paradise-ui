#!/usr/bin/env bash
# pictures.sh <folder>: takes what `cargo run --example parts -- <folder> <styles>` drew into the docs, small and without loss.
set -euo pipefail
from=${1:?a folder with <part>-<style>-<mode>.png} to=$(cd "$(dirname "$0")/../.." && pwd)/public/gpui
rm -rf "$to"; mkdir -p "$to"
for f in "$from"/*.png; do
  n=$(basename "$f" .png)
  [[ $n == work-* || $n == sidebar-narrow-* ]] || ffmpeg -v error -y -i "$f" -c:v libwebp -lossless 1 -compression_level 6 "$to/$n.webp" < /dev/null
done
ls "$to" | wc -l; du -sh "$to"
