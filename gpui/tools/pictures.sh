#!/usr/bin/env bash
# pictures.sh <folder>: takes what `cargo run --example parts -- <folder> <styles>` drew into the docs, small and without loss.
# pictures.sh <folder> screens: the same for `--example screens -- <folder> all`, smaller and with a little loss.
set -euo pipefail
from=${1:?a folder with <part>-<style>-<mode>.png} to=$(cd "$(dirname "$0")/../.." && pwd)/public/gpui
if [[ ${2:-} == screens ]]; then
  to=$to/screens; rm -rf "$to"; mkdir -p "$to"
  for f in "$from"/*.png; do
    ffmpeg -v error -y -i "$f" -vf scale=1280:-1:flags=lanczos -c:v libwebp -quality 82 -compression_level 6 "$to/$(basename "$f" .png).webp" < /dev/null
  done
  ls "$to" | wc -l; du -sh "$to"; exit
fi
mkdir -p "$to"; rm -f "$to"/*.webp
for f in "$from"/*.png; do
  n=$(basename "$f" .png)
  [[ $n == work-* || $n == sidebar-narrow-* ]] || ffmpeg -v error -y -i "$f" -c:v libwebp -lossless 1 -compression_level 6 "$to/$n.webp" < /dev/null
done
ls "$to" | wc -l; du -sh "$to"
