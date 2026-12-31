#!/usr/bin/env bash
# tools.sh: what the checks need on a build machine, in a folder of their own beside the worktree: PHP 8.2 and the newest one,
# Composer, a Laravel app with Livewire, and browsers from before commandfor and anchor positions. Nothing system wide.
T=${PD_TOOLS:-$HOME/code/pb-ui-html-tools}
UI=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$T"/{php82,php85,old} && cd "$T" || exit 1
get() {
  [ -x "$1/php" ] || curl -sfL "https://dl.static-php.dev/static-php-cli/bulk/$2-cli-linux-$(uname -m).tar.gz" | tar xz -C "$1"
  "$1/php" -v | head -1
}
export COMPOSER_HOME=$T/composer PATH=$T/php85:$PATH
laravel() {
  get php82 php-8.2.32 && get php85 php-8.5.8 || return 1
  [ -f composer.phar ] || curl -sfL https://getcomposer.org/download/latest-stable/composer.phar -o composer.phar
  [ "$(curl -sfL https://getcomposer.org/download/latest-stable/composer.phar.sha256sum | cut -c1-64)" = "$(sha256sum composer.phar | cut -c1-64)" ] || { echo "composer.phar is not what its site says"; return 1; }
  [ -f laravel/artisan ] || php composer.phar create-project laravel/laravel laravel --no-interaction --prefer-dist 2>&1 | tail -4
  cd laravel || return 1
  [ -d vendor/livewire/livewire ] || php ../composer.phar require livewire/livewire --no-interaction 2>&1 | tail -3
  php artisan --version; php ../composer.phar show livewire/livewire | grep versions
}
browsers() {
  # Fetched and unpacked here: the installer of that Playwright stands still on a new Node. Only for x86_64.
  cd old || return 1
  [ -f package.json ] || echo '{"private":true}' > package.json
  [ -d node_modules/playwright-core ] || npm i --silent --no-audit --no-fund playwright-core@1.48.2
  for b in chromium/1140/chromium-linux firefox/1465/firefox-ubuntu-22.04; do
    ( d=${b%%/*}; [ -f "$d/ready" ] && exit
      curl -sfL -m 600 -C - -o "$d.zip" "https://cdn.playwright.dev/dbazure/download/playwright/builds/$b.zip" || : # what is whole already says so by an error
      timeout 180 python3 -c 'import os,sys,zipfile
z=zipfile.ZipFile(sys.argv[1])
for i in z.infolist():
    f=z.extract(i,sys.argv[2])
    if i.external_attr>>16&0o111 and not i.is_dir(): os.chmod(f,0o755)' "$d.zip" "$d" && touch "$d/ready" && echo "old $d is there" ) &
  done
  wait
  [ -f chromium/ready ] && [ -f firefox/ready ]
}
fonts() {
  # Until package.json has them; a folder of their own, so the library's packages stay as they are.
  [ -d "$UI/html/node_modules/@fontsource-variable/newsreader" ] || npm i --silent --no-audit --no-fund --no-save --prefix "$UI/html" @fontsource-variable/archivo@6 @fontsource-variable/newsreader@6
}
# tools.sh [laravel|browsers|fonts ...]: all of them when none is named, beside each other
r=0 all=()
for f in "${@:-laravel browsers fonts}"; do for g in $f; do $g & all+=($!); done; done
for p in "${all[@]}"; do wait "$p" || r=1; done
exit $r
