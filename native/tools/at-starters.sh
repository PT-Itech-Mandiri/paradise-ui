#!/usr/bin/env bash
# at-starters.sh: makes both starters with the command as somebody would, installs them, and asks types, bundles and the doctor of Expo.
# Expo with pnpm, React Native with npm. After `at-check.sh site`, which packs the command.
cd "$(dirname "$0")/../.." || exit 1
out=$PWD/../out/native work=$HOME/tmp/native-starters bin=$HOME/tmp/native-starters/tool/bin.js
export PARADISE_FRESH=1 EXPO_NO_TELEMETRY=1
# A copy of the command, because another job may clean this folder meanwhile.
rm -rf "$work"; mkdir -p "$work" "$out"; cp -r .build/paradise-ui "$work/tool"; ln -sfn "$PWD/node_modules" "$work/tool/node_modules"; cd "$work" || exit 1
say() { echo "$1: exit $2 in ${SECONDS}s"; }
make() {
  local id=$1 pm=$2 x="pnpm exec"; [ "$pm" = npm ] && x="npx --no-install"
  # Expo takes no app with the name of a package it needs.
  node "$bin" new "orders-$id" --framework "$id" --pm "$pm" --yes; say "$id new" $?
  cd "orders-$id" || return
  $x tsc --noEmit; say "$id types" $?
  $x expo export --platform android --platform ios --output-dir dist-phone; say "$id android and ios" $?
  node "$bin" add stamp-pad ratchet-dial progress; say "$id add" $?
  node "$bin" init --accent teal; say "$id init" $?
  $x tsc --noEmit; say "$id types after add" $?
  pnpm dlx expo-doctor@1.21.9; say "$id doctor" $?
  # The bare one is not made for a browser. Only here it gets what that takes, to have a picture of it.
  [ "$id" = react-native ] && { $x expo install react-dom react-native-web @expo/metro-runtime; say "$id web packages" $?; }
  $x expo export --platform web --output-dir dist-web; say "$id web" $?
}
(make expo pnpm > "$out/starter-expo.log" 2>&1) &
(make react-native npm > "$out/starter-react-native.log" 2>&1) &
wait
grep -h "exit [0-9]* in" "$out"/starter-*.log
