// assemble.mjs: the starters as a person gets them, in dist/html-try, and the Laravel one in the app on this machine
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { filesOf } from "../../cli/starter.ts";
import { PARTS, snippet, whole } from "../docs.ts";
import { SAMPLE } from "../pack.ts";
import { lay, print, SCREENS } from "../screens.ts";
import { TOOLS, TRY, UI } from "./lib.mjs";

const fill = (id, to) => {
  for (const [f, text] of filesOf(`${id}/files`, SAMPLE)) {
    mkdirSync(dirname(join(to, f)), { recursive: true });
    writeFileSync(join(to, f), text);
  }
};
rmSync(TRY, { recursive: true, force: true });
for (const k of ["html", "php"]) {
  fill(k, `${TRY}/${k}`);
  cpSync(`${UI}/dist/html`, `${TRY}/${k}/paradise`, {
    recursive: true,
    filter: (f) => !f.endsWith(".zip"),
  });
}
cpSync(`${UI}/html/php/paradise.php`, `${TRY}/php/paradise.php`);
cpSync(`${UI}/html/php/paradise-play.php`, `${TRY}/php/paradise-play.php`);
cpSync(`${UI}/html/php/play`, `${TRY}/php/play`, { recursive: true });
// The screens: the PHP ones beside paradise.php, the HTML ones beside paradise/.
lay(`${TRY}/php`);
cpSync(`${UI}/html/screens`, `${TRY}/html/screens`, {
  recursive: true,
  filter: (f) => !f.endsWith(".php"),
});
for (const id of SCREENS) writeFileSync(`${TRY}/html/screens/${id}.html`, print(id));

// Every part of docs/ on a page, as somebody would paste it. These two take the whole screen or leave by themselves.
const ALONE = ["sidebar", "toast"];
const page = (head, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Parts</title>
${head}
<style>${readFileSync(`${UI}/html/compare/parts.css`, "utf8")}</style>
</head>
<body>
${body.replace(/<main[^>]*>/, '$&\n<h1 class="pd-sr-only">Parts</h1>')}
</body>
</html>
`;
const OWN = `<link rel="stylesheet" href="paradise/paradise.css">
<script src="paradise/paradise.js"></script>
<link rel="stylesheet" href="paradise/paradise-play.css">
<script src="paradise/paradise-play.js"></script>`;
const box = (id, inside) => `<section data-part="${id}">\n${inside}\n</section>`;
const many = (one) =>
  `<main class="parts" data-ready>\n${PARTS.filter((p) => !ALONE.includes(p))
    .map((p) => box(p, one(p)))
    .join("\n")}\n</main>`;
const alone = (p, one) =>
  `<${p === "sidebar" ? "div" : "main"} data-ready data-part="${p}" style="min-height: 1px">\n${one(p)}\n</${p === "sidebar" ? "div" : "main"}>`;
writeFileSync(`${TRY}/html/parts.html`, page(OWN, many(whole)));
writeFileSync(
  `${TRY}/php/parts.php`,
  `<?php declare(strict_types=1); require __DIR__ . '/paradise-play.php'; ?>\n${page(
    OWN,
    many((p) => snippet(p, "php")),
  )}`,
);
for (const p of ALONE) {
  writeFileSync(`${TRY}/html/${p}.html`, page(OWN, alone(p, whole)));
  writeFileSync(
    `${TRY}/php/${p}.php`,
    `<?php declare(strict_types=1); require __DIR__ . '/paradise-play.php'; ?>\n${page(
      OWN,
      alone(p, (x) => snippet(x, "php")),
    )}`,
  );
}
const app = `${TOOLS}/laravel`;
if (existsSync(app)) {
  fill("laravel-blade", app);
  rmSync(`${app}/resources/views/components/pd`, { recursive: true, force: true });
  mkdirSync(`${app}/resources/views/components`, { recursive: true });
  cpSync(`${UI}/html/blade/pd`, `${app}/resources/views/components/pd`, { recursive: true });
  cpSync(`${UI}/html/blade/vendor`, `${app}/resources/views/vendor`, { recursive: true });
  cpSync(`${UI}/dist/html`, `${app}/public/paradise`, { recursive: true });
  for (const d of ["drawings", "loaders", "loading"])
    cpSync(`${UI}/dist/html/${d}`, `${app}/resources/paradise/${d}`, { recursive: true });
  const views = `${app}/resources/views`;
  rmSync(`${views}/parts`, { recursive: true, force: true });
  mkdirSync(`${views}/parts`, { recursive: true });
  for (const p of PARTS) writeFileSync(`${views}/parts/${p}.blade.php`, snippet(p, "blade"));
  writeFileSync(
    `${views}/parts-page.blade.php`,
    page(
      "<x-pd.head play />",
      `@if (count($parts) > 1)<main class="parts" data-ready>@foreach ($parts as $part => $inside)<section data-part="{{ $part }}">{!! $inside !!}</section>@endforeach</main>@else
@php
$own = str_contains(current($parts), '<main');
$tag = $own ? 'div' : 'main';
$title = '<h1 class="pd-sr-only">Parts</h1>';
@endphp
<{{ $tag }} data-ready data-part="{{ array_key_first($parts) }}" style="min-height: 1px">
{!! $own ? preg_replace('/<main[^>]*>/', '$0'.$title, current($parts)) : $title.current($parts) !!}
</{{ $tag }}>
@endif`,
    ),
  );
  // The screens, as the command puts them into an app.
  const shots = `${UI}/html/screens`;
  rmSync(`${views}/screens`, { recursive: true, force: true });
  rmSync(`${views}/components/screen`, { recursive: true, force: true });
  mkdirSync(`${views}/screens`, { recursive: true });
  mkdirSync(`${views}/components/screen`, { recursive: true });
  mkdirSync(`${app}/public/paradise/screens`, { recursive: true });
  for (const f of readdirSync(shots))
    if (f === "_frame.blade.php")
      cpSync(`${shots}/${f}`, `${views}/components/screen/frame.blade.php`);
    else if (f.endsWith(".blade.php")) cpSync(`${shots}/${f}`, `${views}/screens/${f}`);
    else if (/\.(css|js)$/.test(f)) cpSync(`${shots}/${f}`, `${app}/public/paradise/screens/${f}`);
  const live = `${UI}/html/tests/laravel`;
  if (existsSync(live)) {
    cpSync(live, app, { recursive: true });
    writeFileSync(
      `${app}/routes/web.php`,
      `${readFileSync(`${app}/routes/web.php`, "utf8")}\nrequire __DIR__.'/live.php';\n`,
    );
  }
}
console.log("starters are together");
