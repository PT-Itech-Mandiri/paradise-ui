// cloud-ui.mjs <finish|check|try> <folder>: what Paradise UI needs to stand on its own public address. See cloud-ui.sh.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, relative, resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import { missing as missingPreview } from "./native.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const URL_ = process.env.UI_URL ?? "https://ui.paradiseperkasa.com";
const TITLE = "Paradise UI";
const ABOUT =
  "Free React components and app starters in several styles. One command puts them into your project, or makes a new app.";
const TEXT = /\.(html|js|css|json|svg|md|txt|xml|webmanifest)$|(^|\/)_headers$/;
const under = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? under(p) : [p];
  });

/** Every inline script of a page by its hash, so the policy lets in these and no others. */
const hashes = (html) =>
  [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    (m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`,
  );
export const headers = (html) => `/*
  Content-Security-Policy: default-src 'self'; script-src 'self' ${hashes(html).join(" ")}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' data: blob:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'; object-src 'none'
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/native/_expo/*
  Cache-Control: public, max-age=31536000, immutable
/native/assets/*
  Cache-Control: public, max-age=31536000, immutable
/r/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300
/html/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300
/r/paradise-ui-*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
/r/*.tgz
  Content-Type: application/gzip
/r/*.json
  Content-Type: application/json; charset=utf-8
/r/*.md
  Content-Type: text/markdown; charset=utf-8
/html/*.txt
  Content-Type: text/plain; charset=utf-8
/r/*.txt
  Content-Type: text/plain; charset=utf-8
/cargo/*
  Cache-Control: public, max-age=300
/cargo/pa/*
  Content-Type: text/plain; charset=utf-8
/cargo/*.crate
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
  Content-Type: application/gzip
`;
const missing = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>Not found · ${TITLE}</title>
    <style>
      :root { color-scheme: light dark; }
      body { display: grid; min-height: 100vh; margin: 0; place-content: center; padding: 24px; box-sizing: border-box; background: light-dark(#fbf6ec, #1b1815); color: light-dark(#2a2420, #f3ece2); font: 16px/1.6 system-ui, sans-serif; }
      h1 { margin: 0 0 8px; font-size: 28px; line-height: 1.2; }
      p { margin: 0 0 20px; max-width: 44ch; }
      a { color: inherit; font-weight: 600; text-underline-offset: 4px; }
    </style>
  </head>
  <body>
    <h1>This page is not there</h1>
    <p>The address may be old or misspelled. All components and starters are one page away.</p>
    <a href="/">To the start of ${TITLE}</a>
  </body>
</html>
`;
async function finish(out) {
  const page = join(out, "index.html");
  let html = readFileSync(page, "utf8");
  if (!html.includes("og:title"))
    html = html.replace(
      "</head>",
      `  <link rel="canonical" href="${URL_}/" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${URL_}/" />
    <meta property="og:title" content="${TITLE}" />
    <meta property="og:description" content="${ABOUT}" />
    <meta property="og:image" content="${URL_}/preview.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="The first page of ${TITLE}" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>`,
    );
  writeFileSync(page, html);
  writeFileSync(join(out, "_headers"), headers(html));
  writeFileSync(join(out, "404.html"), missing);
  writeFileSync(
    join(out, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${URL_}/sitemap.xml\n`,
  );
  // The pages lie behind a #, so for a search engine there is one page and the lists for agents.
  const paths = ["", "r/llms.txt", "r/llms-full.txt", "LICENSE.txt"];
  writeFileSync(
    join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${URL_}/${p}</loc></url>`).join("\n")}\n</urlset>\n`,
  );
  const { launch } = await import(join(ROOT, "tools/browser.mjs"));
  const s = await serve(out, 0);
  const b = await launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await p.goto(`http://127.0.0.1:${s.address().port}/`, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(out, "preview.png") });
  await b.close();
  s.close();
}

/** Texts that may stand in there although they look like one of ours. */
const FINE = [/\b127\.0\.0\.1\b/g, /\b0\.0\.0\.0\b/g];
const RULES = [
  ["an address on the tailnet", /[\w-]*\.ts\.net\b/gi],
  [
    "an IP address",
    /(?<![\w.+-])(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(?![\w.-])/g,
  ],
  ["a folder of one of our machines", /\/home\/[a-z]\w*/g],
  [
    "the name of one of our machines",
    /\b(?:cmmhero|automation-pp|space-pp|it-ai|cmm-pc)\b[\w-]*/gi,
  ],
  ["one of our internal addresses", /\b(?!ui\.)[\w-]+\.paradiseperkasa\.com\b/gi],
  ["a mail address of ours", /[\w.+-]+@(?:itechmandiri|paradiseperkasa)\.\w+/gi],
  // Said in every way a file can say it: "Paradise Space", "paradise-plaza", "in Space". The key and the gap keep their word.
  [
    "the name of one of our own products",
    /\bparadise[\s_-]?(?:space|plaza|plane|files|inquiry|atrium|task tracker|yard|label|cipl)\b|\b(?:yard-planner|yard-visualizer|product-label|pm-asset|cipl(?:-[a-z]+)?|sap-automation|docucompare)\b/gi,
  ],
  [
    "one of our own products",
    /\b(?:[Ii]n|[Ii]nto|[Oo]f|[Ff]rom|[Ff]or|[Aa]s|[Ll]ike|[Tt]o) Space\b(?! (?:bar|key|or|and)\b)|\bSpace(?: app| preset| workspace|-matched)\b|(?<![Pp]aradise )\b(?:Plaza|Atrium|Bara)\b/g,
  ],
  ["the inside of our products", /\bITDEV\b|\bGod Mode\b|\bmakeplane\b|\b3D landing page\b/g],
  ["an amount in rupiah", /\bRp\.?\s?\d[\d.,]*/g],
  ["a real company", /\bPT\.? (?!Paradise Perkasa\b)[A-Z][a-z]+(?: [A-Z][a-z]+)*/g],
  // The licence says "the characters". Everything else that names one, a slot, a file or a pose, has a drawing with it.
  ["one of our characters", /pipo|flavo(?!u?r)|\bflo\b|pipe-?bots?\b|mascots?/gi],
  [
    "a key or a token",
    /\b(?:sk-[\w-]{20,}|gh[pousr]_\w{20,}|AKIA[A-Z\d]{16}|xox[bap]-[\w-]{10,})|-----BEGIN [A-Z ]*PRIVATE KEY/g,
  ],
];
/** Lines that every pose of the three has, and those of their faces as icons. When they are drawn anew, their new lines come in here. */
const FACES = [
  "A140.4 26 0 0 1 229.8 637.7",
  "M4.3 -8.6A4.3 3.6 0 0 1 -2.1 -5.4",
  "Q-4.1 -11.2 -4.2 -10.0",
  "Q-4.1 -11.1 -4.3 -9.9",
  "Q-4.3 -5.0 -3.9 -4.2",
  "C-6.4 -8.8 -3.7 -12.1 0 -12.2",
  "C-7.2 -8.5 -4.6 -11.7 -1.0 -11.8",
  "A3.6 3.6 0 0 1 43.3 36.7",
  "A3.6 3.6 0 0 1 -43.4 -5.2",
];
/** People who worked on this, from git, and whoever stands in the file that is not in git. */
export function names(file, root = ROOT) {
  const people = new Set();
  try {
    for (const l of execFileSync("git", ["log", "--format=%an%n%cn"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).split("\n"))
      if (l.trim().includes(" ")) people.add(l.trim());
  } catch {
    // A copy without git, as on the build machine.
  }
  const more =
    file && existsSync(file)
      ? readFileSync(file, "utf8")
          .split("\n")
          .map((l) => l.trim())
      : [];
  for (const l of more) if (l && !l.startsWith("#")) people.add(l);
  return [...people];
}
export function found(path, text, people = []) {
  // Drawings are full of numbers with dots.
  let read = text
    .replace(/\b(?:d|points|transform|viewBox)(?:=|:\s?)"[^"]*"/g, "")
    .replace(/\bd:`[^`]*`/g, "");
  for (const f of FINE) read = read.replaceAll(f, "");
  const out = RULES.flatMap(([what, r]) =>
    [...new Set(read.match(r))].map((m) => `${path}: ${what}: ${m}`),
  );
  // A picture in a style or an address has its spaces written out.
  const lines = text.replaceAll("%20", " ");
  if (FACES.some((f) => lines.includes(f)))
    out.push(`${path}: the drawing of one of our characters`);
  // A plain search first: the list has thousands of names, and a pattern for each in every file takes minutes.
  const low = read.toLowerCase();
  for (const p of people)
    if (
      low.includes(p.toLowerCase()) &&
      new RegExp(`(?<![\\p{L}])${p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu").test(
        read,
      )
    )
      out.push(`${path}: a name that may not go out: ${p}`);
  return out;
}
/** The files of a tarball, by name. */
export function* untar(buf) {
  const b = gunzipSync(buf);
  for (let i = 0; i + 512 <= b.length && b[i];) {
    const str = (a, n) => b.toString("utf8", i + a, i + a + n).replace(/\0.*$/s, "");
    const size = Number.parseInt(str(124, 12), 8) || 0;
    const name = [str(345, 155), str(0, 100)].filter(Boolean).join("/");
    if (str(156, 1) !== "5") yield [name, b.subarray(i + 512, i + 512 + size)];
    i += 512 + Math.ceil(size / 512) * 512;
  }
}
export function check(out, people) {
  const bad = [];
  const all = under(out);
  const has = (f) => existsSync(join(out, f));
  for (const f of [
    "index.html",
    "404.html",
    "_headers",
    "robots.txt",
    "sitemap.xml",
    "preview.png",
    "favicon.svg",
    "LICENSE.txt",
    "THIRD-PARTY.txt",
    "r/registry.json",
    "r/button.json",
    "r/cli.json",
    "r/paradise-ui.tgz",
    "r/llms.txt",
    "r/llms-full.txt",
    "r/prompts/new.md",
    "html/paradise.css",
    "html/paradise.js",
    "html/paradise-html.zip",
    "html/snippet.txt",
    "cargo/config.json",
    "cargo/pa/ra/paradise-gpui",
  ])
    if (!has(f)) bad.push(`${f} is not there`);
  bad.push(...missingPreview(join(out, "native"), "/native"));
  if (all.length > 20_000) bad.push(`${all.length} files, and Pages takes 20000`);
  for (const f of all) {
    const at = relative(out, f);
    if (statSync(f).size > 25 * 2 ** 20) bad.push(`${at} is over 25 MiB`);
    // The notices name their own authors, addresses and versions.
    if (/^(?:native\/)?THIRD-PARTY\.txt$/.test(at)) continue;
    if (TEXT.test(at)) bad.push(...found(at, readFileSync(f, "utf8"), people));
    if (at === "r/paradise-ui.tgz" || at.endsWith(".crate"))
      for (const [name, b] of untar(readFileSync(f)))
        if (!/THIRD-PARTY\.\w+$|OFL\.txt$|LICENSE-tabler\.txt$/.test(name) && !b.includes(0))
          bad.push(...found(`${at} > ${name}`, b.toString("utf8"), people));
    if (at.endsWith(".map")) bad.push(`${at}: a source map`);
  }
  if (has("r/cli.json")) {
    const { file } = JSON.parse(readFileSync(join(out, "r/cli.json"), "utf8"));
    if (!file.startsWith(`${URL_}/r/`)) bad.push(`r/cli.json leads to ${file}`);
    else if (!has(file.slice(URL_.length + 1))) bad.push(`${file} is not there`);
  }
  return { bad, files: all.length, size: all.reduce((n, f) => n + statSync(f).size, 0) };
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};
/** Serves the folder with its _headers, as Pages does: every rule that fits counts, and ! takes one away. */
export function serve(out, port) {
  const rules = [];
  for (const l of readFileSync(join(out, "_headers"), "utf8").split("\n"))
    if (l && !l.startsWith(" "))
      rules.push({
        at: new RegExp(`^${l.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")}$`),
        set: [],
      });
    else if (l.trim()) rules.at(-1).set.push(l.trim());
  const s = createServer((q, r) => {
    const path = decodeURIComponent(new URL(q.url, "http://x").pathname);
    const f = join(out, path.endsWith("/") ? `${path}index.html` : path);
    const there =
      f.startsWith(out) && existsSync(f) && statSync(f).isFile() && !path.startsWith("/_");
    const send = there ? f : join(out, "404.html");
    const h = { "content-type": TYPES[extname(send)] ?? "application/octet-stream" };
    for (const { at, set } of rules)
      if (at.test(path))
        for (const l of set)
          if (l.startsWith("! ")) delete h[l.slice(2).toLowerCase()];
          else {
            const k = l.slice(0, l.indexOf(":")).toLowerCase();
            h[k] =
              k in h && k !== "content-type"
                ? `${h[k]}, ${l.slice(l.indexOf(":") + 2)}`
                : l.slice(l.indexOf(":") + 2);
          }
    delete h["strict-transport-security"];
    r.writeHead(there ? 200 : 404, h).end(readFileSync(send));
  });
  return new Promise((go) => s.listen(port, "127.0.0.1", () => go(s)));
}
/** Opens every page behind the policy. A picture or script that it stops shows in the console. */
async function visit(out) {
  const { launch } = await import(join(ROOT, "tools/browser.mjs"));
  const s = await serve(out, 8791);
  const b = await launch();
  const ids = JSON.parse(readFileSync(join(out, "r/registry.json"), "utf8")).items.map(
    (i) => i.name,
  );
  const pages = [
    "home",
    "start",
    "themes",
    "products",
    "feel",
    "gpui",
    "board",
    "licence",
    "view/dashboard",
    "view/phones",
    "native",
    "native/button",
    "native/pagination",
    ...ids.map((i) => `components/${i}`),
    "html",
    ...readdirSync(join(out, "html/parts"))
      .filter((f) => f.endsWith(".html"))
      .map((f) => `html/${f.slice(0, -5)}`),
  ];
  const wrong = new Set();
  await Promise.all(
    [0, 1, 2].map(async (lane) => {
      const p = await b.newPage({
        viewport: { width: 1280, height: 900 },
        reducedMotion: "reduce",
      });
      let now = "";
      p.on("pageerror", (e) => wrong.add(`${now}: ${e.message.slice(0, 200)}`));
      p.on(
        "console",
        (m) => m.type() === "error" && wrong.add(`${now}: ${m.text().slice(0, 240)}`),
      );
      for (now of pages.filter((_, i) => i % 3 === lane)) {
        await p.goto(`http://127.0.0.1:8791/#/${now}`, { waitUntil: "load" });
        await p.waitForTimeout(150);
        if (now.startsWith("native/"))
          await p
            // The page before it may still have frames of its own.
            .frameLocator("iframe[title$='React Native']")
            .getByTestId("stage")
            .waitFor({ timeout: 15_000 })
            .catch(() => wrong.add(`${now}: the phone preview does not draw`));
      }
    }),
  );
  const lost = await fetch("http://127.0.0.1:8791/not/there");
  if (lost.status !== 404) wrong.add(`a page that is not there answers ${lost.status}`);
  for (const [f, want] of [
    ["r/button.json", "application/json; charset=utf-8"],
    ["r/paradise-ui.tgz", "application/gzip"],
    ["r/llms.txt", "text/plain; charset=utf-8"],
    ["r/prompts/new.md", "text/markdown; charset=utf-8"],
    ["html/paradise.css", "text/css"],
    ["html/snippet.txt", "text/plain; charset=utf-8"],
  ]) {
    const r = await fetch(`http://127.0.0.1:8791/${f}`);
    if (
      r.headers.get("content-type") !== want ||
      r.headers.get("access-control-allow-origin") !== "*"
    )
      wrong.add(`${f} comes as ${r.headers.get("content-type")}`);
  }
  await b.close();
  s.close();
  console.log(
    wrong.size ? [...wrong].join("\n") : `${pages.length} pages, no error with the policy on`,
  );
  return wrong.size;
}

if (process.argv[1] === import.meta.filename) {
  const [what, dir] = process.argv.slice(2);
  const out = resolve(dir);
  if (what === "finish") await finish(out);
  else if (what === "try") process.exit((await visit(out)) ? 1 : 0);
  else {
    const file = process.env.PUBLIC_NAMES;
    const people = names(file);
    const r = check(out, people);
    if (!people.length) {
      // A copy on the build machine has no git, so the names wait until the folder is back.
      console.log(
        "Nobody's name was looked for: there is no git here and no list. Run the check again where there is.",
      );
      if (process.env.NEED_NAMES) r.bad.push("the names of people were not looked for");
    } else if (!file || !existsSync(file))
      console.log(`No list of names at ${file}: only the names in git were looked for.`);
    if (r.bad.length) {
      console.error(
        `This may not go out:\n${r.bad
          .slice(0, 60)
          .map((l) => `  ${l}`)
          .join("\n")}${r.bad.length > 60 ? `\n  and ${r.bad.length - 60} more` : ""}`,
      );
      process.exit(1);
    }
    console.log(
      `${r.files} files, ${(r.size / 1e6).toFixed(1)} MB, nothing in it that may not go out. ${people.length} names looked for.`,
    );
  }
}
