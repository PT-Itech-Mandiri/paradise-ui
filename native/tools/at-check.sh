#!/usr/bin/env bash
# at-check.sh [install] [step...]: runs the steps on the build machine, two at a time, each with its own log in out/native.
# Steps: types test web android ios doctor site docs
cd "$(dirname "$0")/.." || exit 1
out=../../out/native; mkdir -p $out
step() {
  case $1 in
    types) node tools/tokens.mts check && node tools/demos.mts check && node_modules/.bin/tsc ;;
    test) node_modules/.bin/jest --maxWorkers=2 ;;
    web) CI=1 node_modules/.bin/expo export --platform web --output-dir dist ;;
    android | ios) CI=1 node_modules/.bin/expo export --platform "$1" --output-dir "dist/$1" ;;
    doctor) pnpm dlx expo-doctor@1.21.9 ;;
    site) cd .. && node tools/registry.ts && node tools/cli.ts && node_modules/.bin/vp build ;;
    docs) NATIVE_BASE=/ui/native CI=1 node_modules/.bin/expo export --platform web --output-dir ../dist/native ;;
  esac
}
if [ "$1" = install ]; then
  shift
  (pnpm install --no-frozen-lockfile > $out/install.log 2>&1; echo "install native: $?"; cp pnpm-lock.yaml $out/) &
  (cd .. && pnpm install --frozen-lockfile > ../out/native/install-ui.log 2>&1; echo "install ui: $?") &
  wait
fi
for s in "$@"; do
  while [ "$(jobs -rp | wc -l)" -ge 2 ]; do wait -n; done
  (SECONDS=0; step "$s" > "$out/$s.log" 2>&1; echo "$s: exit $? in ${SECONDS}s") &
done
wait
