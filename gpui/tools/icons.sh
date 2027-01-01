#!/usr/bin/env bash
# icons.sh: fetches the Tabler icons (MIT) that the parts use, at the version the web parts use.
set -euo pipefail
cd "$(dirname "$0")/../assets/icons"
v=$(grep -o '"@tabler/icons-react": "[^"]*' ../../../package.json | grep -o '[0-9][0-9.]*$')
for i in alert-triangle arrow-right box check chevron-down chevron-left chevron-right chevron-up circle-check copy file info-circle layout-sidebar loader-2 square \
  maximize menu-2 message minus moon plus search selector settings sun trash x xbox-x dots calendar truck users download; do
  curl -fsSL "https://cdn.jsdelivr.net/npm/@tabler/icons@$v/icons/outline/$i.svg" -o "$i.svg" &
done
curl -fsSL "https://cdn.jsdelivr.net/npm/@tabler/icons@$v/LICENSE" -o LICENSE-tabler.txt &
wait
ls | wc -l
