// play-kinds.mjs: the showpieces on one page in HTML, PHP and Blade: the three have to be the same tags, attributes and words,
// no id twice, no error with all of them at once, and axe finds nothing in any style, light or dark.
// Run after build.ts, pack.ts and assemble.mjs.
import { readFileSync } from "node:fs";
import { HTML_PARTS } from "../items.ts";
import { launch, serve, UI, url } from "./lib.mjs";

const ids = Object.keys(HTML_PARTS).filter((id) => HTML_PARTS[id].play);
const PAGE = { html: "parts.html", php: "parts.php", blade: "parts" };
const b = await launch();
const stop = await serve("html", "php", "blade");
let bad = 0;
const fail = (what) => {
  bad += 1;
  console.log(`FAIL ${what}`);
};
/** As the server sent it: every element with its attributes and its own words. */
async function tree(kind) {
  const c = await b.newContext({ javaScriptEnabled: false });
  const p = await c.newPage();
  await p.goto(url(kind, PAGE[kind]), { waitUntil: "domcontentloaded" });
  const out = await p.evaluate((want) => {
    const round = (v) =>
      v
        .replaceAll(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 100) / 100))
        .replaceAll(/\s+/g, " ")
        .replaceAll(/([:;]) /g, "$1")
        .replace(/;$/, "")
        .trim()
        .toLowerCase();
    return Object.fromEntries(
      want.map((id) => {
        const box = document.querySelector(`section[data-part="${id}"]`);
        return [
          id,
          box &&
            [box, ...box.querySelectorAll("*")].map((el) => {
              const attrs = [...el.attributes]
                .map(
                  (a) =>
                    `${a.name}=${a.name === "class" ? a.value.split(/\s+/).filter(Boolean).sort().join(" ") : round(a.value)}`,
                )
                .sort();
              const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data);
              return `${el.localName} ${attrs.join(" ")} | ${own.join("").replaceAll(/\s+/g, " ").trim()}`;
            }),
        ];
      }),
    );
  }, ids);
  await c.close();
  return out;
}
const [html, php, blade] = [await tree("html"), await tree("php"), await tree("blade")];
for (const id of ids)
  for (const [kind, other] of [
    ["php", php],
    ["blade", blade],
  ]) {
    const a = html[id] ?? [];
    const z = other[id] ?? [];
    const at = Array.from({ length: Math.max(a.length, z.length) }, (_, i) => i).find(
      (i) => a[i] !== z[i],
    );
    if (!a.length) fail(`${id} is not on the HTML page`);
    else if (at !== undefined)
      fail(`${id} ${kind}\n  html: ${a[at]?.slice(0, 300)}\n  ${kind}: ${z[at]?.slice(0, 300)}`);
  }
const axe = readFileSync(`${UI}/node_modules/axe-core/axe.min.js`, "utf8");
for (const kind of ["html", "php", "blade"]) {
  const c = await b.newContext({ reducedMotion: "reduce", viewport: { width: 1200, height: 900 } });
  const p = await c.newPage();
  p.on("pageerror", (e) => fail(`${kind}: ${e.message}`));
  await p.addInitScript(() => {
    // Two parts must not say two things under one word.
    const assign = Object.assign;
    Object.assign = (to, ...from) => {
      if (to === window.Paradise?.words)
        for (const f of from)
          for (const k of Object.keys(f))
            if (k in to && String(to[k]) !== String(f[k])) console.error(`word said twice: ${k}`);
      return assign(to, ...from);
    };
  });
  p.on("console", (m) => m.type() === "error" && fail(`${kind}: ${m.text()}`));
  await p.goto(url(kind, PAGE[kind]));
  await p.waitForTimeout(800);
  await p.evaluate((want) => {
    for (const s of document.querySelectorAll("section[data-part]"))
      if (!want.includes(s.dataset.part)) s.remove();
  }, ids);
  const twice = await p.evaluate(() => {
    const seen = new Set();
    return [...document.querySelectorAll("[id]")]
      .map((e) => e.id)
      .filter((id) => seen.size === seen.add(id).size);
  });
  if (twice.length) fail(`${kind}: ids twice: ${[...new Set(twice)].join(" ")}`);
  if (kind === "html") {
    await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
    await p.evaluate(axe);
    for (const style of [
      "lobby",
      "steel",
      "outline",
      "pop",
      "console",
      "linen",
      "foundry",
      "brand",
    ])
      for (const mode of ["light", "dark"]) {
        const found = await p.evaluate(
          async ([s, m]) => {
            document.documentElement.dataset.style = s;
            document.documentElement.classList.toggle("dark", m === "dark");
            await new Promise((r) => setTimeout(r, 60));
            // Fifty parts on one page: their headings are not in an order of one page.
            const { violations } = await axe.run(document, {
              resultTypes: ["violations"],
              rules: { "heading-order": { enabled: false } },
            });
            return violations.map(
              (x) =>
                `${x.id} (${x.nodes.length}) ${x.nodes
                  .slice(0, 3)
                  .map((n) => `${n.target} [${n.any[0]?.message ?? n.all[0]?.message ?? ""}]`)
                  .join(" , ")}`,
            );
          },
          [style, mode],
        );
        if (found.length) fail(`axe ${style} ${mode}:\n  ${found.join("\n  ")}`);
      }
  }
  await c.close();
}
await b.close();
stop();
console.log(`${ids.length} showpieces, ${bad} wrong`);
process.exit(bad ? 1 : 0);
