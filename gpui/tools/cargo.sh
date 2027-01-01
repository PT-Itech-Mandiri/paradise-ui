#!/usr/bin/env bash
# cargo.sh <cargo arguments>: cargo with its target folder outside the project. Few jobs at once, because linking GPUI is
# heavy. What a computer lacks goes into that folder too, so nothing on it changes: a Rust that is new enough, and a linker
# name for the X11 keyboard library where only the library itself is there and not its -dev package.
set -euo pipefail
RUST=1.101.0
cache=${PARADISE_GPUI_CACHE:-$HOME/pb-ui-target}
mkdir -p "$cache/lib"
export PATH="$HOME/.cargo/bin:$PATH" CARGO_TARGET_DIR="$cache" CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-4}" CARGO_INCREMENTAL=0
if [ "$(printf '%s\n' 1.100.0 "$(rustc --version | cut -d' ' -f2)" | sort -V | head -1)" != 1.100.0 ]; then
  export RUSTUP_HOME="$cache/rustup" RUSTUP_TOOLCHAIN=$RUST
  [ -d "$RUSTUP_HOME/toolchains" ] && rustc --version >/dev/null 2>&1 || rustup toolchain install $RUST --profile minimal --no-self-update
fi
if ! pkg-config --exists xkbcommon-x11 2>/dev/null; then
  so=$(ls /usr/lib/*/libxkbcommon-x11.so.0 2>/dev/null | head -1)
  [ -n "$so" ] && ln -sf "$so" "$cache/lib/libxkbcommon-x11.so"
  export LIBRARY_PATH="$cache/lib${LIBRARY_PATH:+:$LIBRARY_PATH}"
fi
exec cargo "$@"
