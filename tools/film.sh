#!/usr/bin/env bash
# film.sh <out.mp4> <style/scene>...: one film from the frames of motion.mjs, each scene as fast as it is and then four times slower
set -euo pipefail
cd "$(dirname "$0")/../out/ui/motion"
out=$1 tmp=$(mktemp -d) n=0
shift
font=$(ls ../../../gpui/assets/fonts/*.ttf | head -n 1)
for s in "$@"; do
  for slow in 1 4; do
    n=$((n + 1))
    word="${s/\// }"
    [ $slow = 4 ] && word="$word, four times slower"
    # The last picture stays for a moment.
    ffmpeg -v error -y -framerate $((60 / slow)) -i "$s/%04d.jpg" -vf "scale='min(1000,iw)':'min(640,ih)':force_original_aspect_ratio=decrease,pad=1040:720:(ow-iw)/2:(oh-ih)/2+16:0xE9E6E0,drawtext=fontfile=$font:text='$word':x=20:y=14:fontsize=20:fontcolor=0x211a17,tpad=stop_mode=clone:stop_duration=0.5,fps=60,format=yuv420p" \
      -c:v libx264 -crf 20 "$tmp/$(printf %03d $n).mp4"
  done
done
for f in "$tmp"/*.mp4; do echo "file '$f'"; done >"$tmp/list"
ffmpeg -v error -y -f concat -safe 0 -i "$tmp/list" -c copy -movflags +faststart "$out"
rm -r "$tmp"
