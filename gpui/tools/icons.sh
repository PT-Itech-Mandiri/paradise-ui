#!/usr/bin/env bash
# icons.sh: fetches the Tabler icons (MIT) that the parts use, at the version the web parts use.
set -euo pipefail
cd "$(dirname "$0")/../assets/icons"
v=$(grep -o '"@tabler/icons-react": "[^"]*' ../../../package.json | grep -o '[0-9][0-9.]*$')
for i in alert-triangle arrow-right box check chevron-down chevron-left chevron-right chevron-up circle-check copy file info-circle layout-sidebar loader-2 square \
  maximize menu-2 message minus moon plus search selector settings sun trash x xbox-x dots calendar truck users download arrow-back-up arrow-down chevrons-right lock lock-open volume volume-off \
  alert-circle arrow-down-right arrow-up arrow-up-right arrows-horizontal arrows-sort checks circle clock cloud-upload device-desktop external-link file-spreadsheet file-text file-type-pdf file-zip folder folder-open logout paperclip photo player-pause player-play refresh send-2 text-wrap zoom-in zoom-out slash grip-vertical grip-horizontal star heart mood-smile bell pencil eye upload columns filter home; do
  curl -fsSL "https://cdn.jsdelivr.net/npm/@tabler/icons@$v/icons/outline/$i.svg" -o "$i.svg" &
done
curl -fsSL "https://cdn.jsdelivr.net/npm/@tabler/icons@$v/LICENSE" -o LICENSE-tabler.txt &
v2="https://cdn.jsdelivr.net/npm/@tabler/icons@$v/icons/filled"
for i in circle player-play; do curl -fsSL "$v2/$i.svg" -o "$i-filled.svg" & done
wait
ls | wc -l
