#!/usr/bin/env bash
# cloud-ui.sh [build|check|try|deploy]: Paradise UI for everybody, at https://ui.paradiseperkasa.com, with no sign-in.
#   build   makes out/cloud-ui and checks it (without a word it does this)
#   check   reads out/cloud-ui once more
#   try     shows it on http://127.0.0.1:8791 with the headers it gets online, and opens every page in a browser
#   deploy  puts what was built online. Only when a person says so
# FIRST=1 is for the very first time, while nothing answers at the address: otherwise the build stops, so that no version of the
# Rust crate that somebody uses gets lost.
# UI_URL and PROJECT can be set from outside. PUBLIC_NAMES is a file with names that may not go out, one on a line: customers,
# suppliers, colleagues. It stays out of git.
set -euo pipefail
cd "$(dirname "$0")/.."
export UI_URL=${UI_URL:-https://ui.paradiseperkasa.com} PUBLIC_NAMES=${PUBLIC_NAMES:-$HOME/.config/paradise/public-names.txt}
PROJECT=${PROJECT:-paradise-ui} OUT=$PWD/out/cloud-ui
case ${1:-build} in
  build)
    rm -rf "$OUT"; mkdir -p "$OUT/r"
    cmp -s pnpm-lock.yaml node_modules/.pnpm/lock.yaml || pnpm install --frozen-lockfile
    ( export PARADISE_UI=$UI_URL PARADISE_BASE=/ PARADISE_OUT=$OUT/r
      node tools/third-party.mjs check
      node tools/registry.ts && node tools/cli.ts
      PARADISE_CARGO=$OUT/cargo node gpui/tools/crate.ts --keep ${FIRST:+--first}
      node_modules/.bin/vp build --outDir "$OUT" --emptyOutDir false --logLevel warn
      PARADISE_HTML=$OUT/html node html/build.ts && PARADISE_HTML=$OUT/html node html/pack.ts
      cp LICENSE "$OUT/LICENSE.txt"; cp THIRD-PARTY.txt "$OUT/THIRD-PARTY.txt"
      node tools/native.mjs "$OUT/native" )
    node tools/cloud-ui.mjs finish "$OUT"
    node tools/cloud-ui.mjs check "$OUT" ;;
  check) node tools/cloud-ui.mjs check "$OUT" ;;
  try) node tools/cloud-ui.mjs try "$OUT" ;;
  deploy)
    WRANGLER=${WRANGLER:-$(command -v wrangler || true)}
    [ -n "$WRANGLER" ] || { echo "no wrangler: set WRANGLER to the program" >&2; exit 1; }
    NEED_NAMES=1 node tools/cloud-ui.mjs check "$OUT"
    WRANGLER_SEND_METRICS=false "$WRANGLER" pages deploy "$OUT" --project-name "$PROJECT" --branch main --commit-dirty=true ;;
  *) sed -n 2,11p "$0"; exit 1 ;;
esac
