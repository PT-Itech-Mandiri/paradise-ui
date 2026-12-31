// third-party.mjs [check]: writes THIRD-PARTY.txt, the notices of everything the library and its site are built on, from what
// is installed. A licence that is not in the list stops it, so nobody adds a package whose terms do not fit ours.
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const ONE = /^(MIT|ISC|0BSD|BSD-2-Clause|BSD-3-Clause|Apache-2\.0|OFL-1\.1)$/;
/** All of them have to fit where they count together, and one is enough where there is a choice. */
const fits = (l) =>
  l
    .replace(/[()]/g, "")
    .split(" OR ")
    .some((o) => o.split(" AND ").every((one) => ONE.test(one.trim())));
const seen = new Map();
const find = (name, from) => {
  for (let d = from; ; d = dirname(d)) {
    const at = join(d, "node_modules", name);
    if (existsSync(join(at, "package.json"))) return realpathSync(at);
    if (dirname(d) === d) return null;
  }
};
const walk = (names, from) => {
  for (const name of names) {
    const at = find(name, from);
    if (!at || seen.has(name)) continue;
    const pkg = JSON.parse(readFileSync(join(at, "package.json"), "utf8"));
    const file = readdirSync(at).find((f) => /^licen[cs]e(\.|$)/i.test(f));
    const home = typeof pkg.repository === "string" ? pkg.repository : (pkg.repository?.url ?? "");
    seen.set(name, {
      licence: pkg.license ?? "",
      text: file ? readFileSync(join(at, file), "utf8").replaceAll("\r", "").trim() : "",
      from: home.replace(/^git\+/, "").replace(/\.git$/, ""),
    });
    walk(
      Object.keys(pkg.dependencies ?? {}).filter((d) => !d.startsWith("@types/")),
      at,
    );
  }
};
const own = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
// Tailwind's base styles and shadcn's way of handing out parts are in what we ship, though they are tools here.
walk([...Object.keys(own.dependencies), "tailwindcss"], ROOT);
const shadcn = find("shadcn", ROOT);
if (shadcn) {
  const file = readdirSync(shadcn).find((f) => /^licen[cs]e/i.test(f));
  seen.set("shadcn", {
    licence: "MIT",
    text: file ? readFileSync(join(shadcn, file), "utf8").trim() : "",
    from: "https://github.com/shadcn-ui/ui",
  });
}
const bad = [...seen].filter(([, p]) => !fits(p.licence));
if (bad.length) {
  console.error(
    `These terms were not looked at yet:\n${bad.map(([n, p]) => `  ${n}: ${p.licence || "none"}`).join("\n")}`,
  );
  process.exit(1);
}
const same = Map.groupBy(
  [...seen].sort(([a], [b]) => (a < b ? -1 : 1)),
  ([, p]) => p.text || `${p.licence}, as named in its package.json`,
);
const text = `Paradise UI is built on the work of others. These are their notices. Their terms count for their
parts, and ours in LICENSE for the rest. Apps that Paradise UI starts are made by the command of
their framework, which brings its own terms along.

${[...same].map(([t, all]) => `${"=".repeat(80)}\n${all.map(([n, p]) => `${n} (${p.licence})${p.from ? `  ${p.from}` : ""}`).join("\n")}\n${"-".repeat(80)}\n${t}\n`).join("\n")}`;
const file = join(ROOT, "THIRD-PARTY.txt");
if (process.argv[2] === "check") {
  const names = (t) => t.match(/^\S+ \([^)]+\)(?=\s|$)/gm)?.join("\n");
  if (!existsSync(file) || names(readFileSync(file, "utf8")) !== names(text)) {
    console.error(
      "THIRD-PARTY.txt is older than what is installed. Run: node tools/third-party.mjs",
    );
    process.exit(1);
  }
} else writeFileSync(file, text);
console.log(`${seen.size} packages, all with terms that fit`);
