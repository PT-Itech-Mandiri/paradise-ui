#!/usr/bin/env bash
# cargo.sh <cargo arguments>: cargo with its target folder outside the project, and a linker name for the X11 keyboard
# library on machines that have the library itself but not its -dev package. Few jobs at once, because linking GPUI is heavy.
set -euo pipefail
cache=${PARADISE_GPUI_CACHE:-$HOME/pb-ui-target}
mkdir -p "$cache/lib"
if ! pkg-config --exists xkbcommon-x11 2>/dev/null; then
  so=$(ls /usr/lib/*/libxkbcommon-x11.so.0 2>/dev/null | head -1)
  [ -n "$so" ] && ln -sf "$so" "$cache/lib/libxkbcommon-x11.so"
  export LIBRARY_PATH="$cache/lib${LIBRARY_PATH:+:$LIBRARY_PATH}"
fi
export PATH="$HOME/.cargo/bin:$PATH" CARGO_TARGET_DIR="$cache" CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-4}" CARGO_INCREMENTAL=0
exec cargo "$@"
