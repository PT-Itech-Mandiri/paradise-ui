# Deployment

https://ui.paradiseperkasa.com is the Cloudflare Pages project `paradise-ui` (set in `tools/cloud-ui.sh`). It has no sign-in.

## Gates

```bash
vp install
node_modules/.bin/vp run build
node_modules/.bin/vp test
node_modules/.bin/vp check
bash tools/cloud-ui.sh build    # makes out/cloud-ui and checks that nothing internal is in it
bash tools/cloud-ui.sh try      # every page, with the headers it gets online
```

The check reads names that may not go out from `~/.config/paradise/public-names.txt`. Add `FIRST=1` to the build only while nothing answers at the address.

## Deploy

Only when a person says so. Wrangler is not installed, so point `WRANGLER` at a script. Cloudflare must already be signed in (`vp dlx wrangler@4.156.0 whoami`).

```bash
w=$(mktemp); printf '#!/bin/sh\nexec vp dlx wrangler@4.156.0 "$@"\n' > "$w"; chmod +x "$w"
WRANGLER=$w bash tools/cloud-ui.sh deploy
```

## Proof

```bash
U=https://ui.paradiseperkasa.com
for p in / r/cli.json r/button.json r/paradise-ui.tgz html/paradise.css cargo/config.json; do curl -s -o /dev/null -w "%{http_code} $p\n" $U/${p#/}; done    # all 200
cmp <(curl -s $U/r/cli.json) out/cloud-ui/r/cli.json && echo "the new build is live"
```
