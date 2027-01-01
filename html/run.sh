#!/usr/bin/env bash
# run.sh [react|php|measure|parts|move|shots|act|act-parts|firefox|old|livewire|ring|axe|feel ...]: builds the stylesheet and the pages, then the checks asked for. On a
# build machine. NOBUILD=1 takes what is built, so several can run at once. KINDS=html and STYLES=lobby,steel narrow it.
cd "$(dirname "$0")/.." || exit 1
T=${PD_TOOLS:-$HOME/code/pb-ui-html-tools}
if [ -z "$NOBUILD" ]; then
node html/build.ts && node html/pack.ts || exit 1
case " $* " in *" measure "*|*" parts "*|*" move "*|*" shots "*|*" react "*)
  [ -f registry/paradise/lib/paradise-themes.css ] || node tools/registry.ts >/dev/null 2>&1
  node_modules/.bin/vp build -c html/compare/vite.config.ts 2>&1 | grep -E "built|rror" -A8
  [ "${PIPESTATUS[0]}" = 0 ] || exit 1 ;;
esac
node html/compare/assemble.mjs || exit 1
fi
K=${KINDS:-html,php,blade}
r=0
for what in "$@"; do
  case $what in
    php) for v in php82 php85; do "$T/$v/php" html/tests/php.php > /tmp/pd-php.txt || r=1; grep -E "FAIL|holds|^PHP|rror" -A1 /tmp/pd-php.txt; rm -f /tmp/pd-php.txt; done ;;
    measure) node html/compare/measure.mjs ${STYLES:-lobby,steel,outline,pop,console,linen,foundry,brand} $K || r=1 ;;
    parts) node html/compare/parts.mjs ${STYLES:-lobby,steel,outline,pop,console,linen,foundry,brand} $K || r=1 ;;
    move) node html/compare/move.mjs ${STYLES:-lobby,steel,outline,pop,console,linen,foundry,brand} ${KINDS:-html} || r=1 ;;
    shots) node html/compare/shots.mjs ${STYLES:-lobby,steel} ${SHEETS:-react,php} || r=1 ;;
    act) node html/compare/act.mjs chromium ${K//,/ } || r=1 ;;
    act-parts) node html/compare/act-parts.mjs ${ENGINE:-chromium} $OLD ${K//,/ } || r=1 ;;
    firefox) node html/compare/act.mjs firefox ${K//,/ } || r=1 ;;
    old) node html/compare/act.mjs chromium old ${K//,/ } || r=1; node html/compare/act.mjs firefox old ${K//,/ } || r=1 ;;
    livewire) node html/compare/livewire.mjs chromium || r=1 ;;
    ring) node html/compare/ring.mjs || r=1 ;;
    feel) node html/compare/feel.mjs || r=1 ;;
    axe) node html/compare/axe.mjs $K || r=1 ;;
  esac
done
exit $r
