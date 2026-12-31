#!/usr/bin/env bash
# run.sh [react|php|measure|shots|act|firefox|old|axe ...]: builds the stylesheet and the pages, then the checks asked for. On a
# build machine. NOBUILD=1 takes what is built, so several can run at once. KINDS=html and STYLES=lobby,steel narrow it.
cd "$(dirname "$0")/.." || exit 1
T=${PD_TOOLS:-$HOME/code/pb-ui-html-tools}
if [ -z "$NOBUILD" ]; then
# Until package.json has them; a folder of their own, so the library's packages stay as they are.
[ -d html/node_modules/@fontsource-variable/newsreader ] || npm i --silent --no-audit --no-fund --no-save --prefix html @fontsource-variable/{archivo@6,newsreader@6} || exit 1
node html/build.ts && node html/pack.ts || exit 1
case " $* " in *" measure "*|*" shots "*|*" react "*)
  [ -f registry/paradise/lib/paradise-themes.css ] || node tools/registry.ts >/dev/null 2>&1
  node_modules/.bin/vite build -c html/compare/vite.config.ts 2>&1 | grep -E "built|rror" ;;
esac
node html/compare/assemble.mjs || exit 1
fi
K=${KINDS:-html,php,blade}
r=0
for what in "$@"; do
  case $what in
    php) for v in php82 php85; do "$T/$v/php" html/tests/php.php > /tmp/pd-php.txt || r=1; grep -E "FAIL|holds|^PHP|rror" -A1 /tmp/pd-php.txt; rm -f /tmp/pd-php.txt; done ;;
    measure) node html/compare/measure.mjs ${STYLES:-lobby,steel,outline,pop,space,foundry,brand} $K || r=1 ;;
    shots) node html/compare/shots.mjs ${STYLES:-} || r=1 ;;
    act) node html/compare/act.mjs chromium ${K//,/ } || r=1 ;;
    firefox) node html/compare/act.mjs firefox ${K//,/ } || r=1 ;;
    old) node html/compare/act.mjs chromium old ${K//,/ } || r=1; node html/compare/act.mjs firefox old ${K//,/ } || r=1 ;;
    livewire) node html/compare/livewire.mjs chromium || r=1 ;;
    axe) node html/compare/axe.mjs $K || r=1 ;;
  esac
done
exit $r
