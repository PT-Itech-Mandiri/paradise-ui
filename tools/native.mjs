// native.mjs <folder>: the parts for phones as an app for the browser, for the frames in the docs. Every build of the site makes it.
// PARADISE_BASE is the address of the site it lies in, /ui/ without it. A copy without it does not pass `missing`.
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, resolve } from "node:path";
import { notices, terms } from "./third-party.mjs";

const HERE = resolve(import.meta.dirname, "../native");
const under = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? under(p) : [p];
  });

/** The notices of every package that is in the script, read from its map. The map itself stays at home. */
function thirdParty(to) {
  const seen = new Map();
  for (const map of under(to).filter((f) => f.endsWith(".map"))) {
    const inside = readFileSync(map, "utf8").matchAll(
      /"[^"]*?((?:node_modules\/(?:@[^/"]+\/)?[^/"]+\/)+)[^"]*"/g,
    );
    for (const [, at] of inside) {
      const name = at.slice(at.lastIndexOf("node_modules/") + 13, -1);
      if (!seen.has(name) && existsSync(join(HERE, at, "package.json")))
        seen.set(name, terms(join(HERE, at)));
    }
    rmSync(map);
  }
  if (!seen.size) throw new Error("the map names no packages");
  for (const f of under(to).filter((f) => f.endsWith(".js")))
    writeFileSync(f, readFileSync(f, "utf8").replace(/\n?\/\/# sourceMappingURL=.*$/m, ""));
  writeFileSync(
    join(to, "THIRD-PARTY.txt"),
    notices(seen, "What the previews of the phone parts are built on. These are their notices."),
  );
  return seen.size;
}
/** What is not as it should be in a preview that is served under `base`, such as /ui/native. */
export function missing(dir, base) {
  if (!existsSync(join(dir, "index.html"))) return ["the preview of the phone parts is not there"];
  const files = under(dir).map((f) => `${base}/${relative(dir, f)}`);
  const scripts = [
    ...readFileSync(join(dir, "index.html"), "utf8").matchAll(/<script[^>]* src="([^"]+)"/g),
  ].map((m) => m[1]);
  const bad = scripts.filter((s) => !files.includes(s)).map((s) => `${s} is not there`);
  if (!scripts.length) bad.push("the preview of the phone parts has no script");
  if (!files.includes(`${base}/THIRD-PARTY.txt`)) bad.push("the preview has no notices");
  if (!files.some((f) => f.endsWith(".ttf"))) bad.push("the preview has no fonts");
  for (const s of scripts.filter((s) => files.includes(s)))
    for (const [, font] of readFileSync(join(dir, s.slice(base.length)), "utf8").matchAll(
      /"([^"]+\.ttf)"/g,
    ))
      if (!files.includes(font)) bad.push(`${font} is not there`);
  // Cloudflare Pages leaves these out without a word.
  if (files.some((f) => f.includes("/node_modules/"))) bad.push("a node_modules in the preview");
  return bad;
}
function make(to, base) {
  const began = Date.now();
  const run = (program, args) =>
    execFileSync(program, args, {
      cwd: HERE,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, NATIVE_BASE: base, EXPO_NO_TELEMETRY: "1", CI: "1" },
    });
  const has = (f) => (existsSync(join(HERE, f)) ? readFileSync(join(HERE, f), "utf8") : "");
  if (has("pnpm-lock.yaml") !== has("node_modules/.pnpm/lock.yaml"))
    run("pnpm", ["install", "--frozen-lockfile"]);
  const installed = Date.now();
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  run(join(HERE, "node_modules/.bin/expo"), [
    "export",
    "--platform",
    "web",
    "--source-maps",
    "--output-dir",
    to,
  ]);
  const packages = thirdParty(to);
  if (existsSync(join(to, "assets/node_modules"))) {
    renameSync(join(to, "assets/node_modules"), join(to, "assets/packages"));
    for (const f of under(to).filter((f) => f.endsWith(".js")))
      writeFileSync(
        f,
        readFileSync(f, "utf8").replaceAll("/assets/node_modules/", "/assets/packages/"),
      );
  }
  const bad = missing(to, base);
  if (bad.length) throw new Error(bad.join("\n"));
  const size = under(to).reduce((n, f) => n + statSync(f).size, 0);
  const s = (ms) => `${(ms / 1000).toFixed(0)} s`;
  console.log(
    `phone preview built: ${(size / 1e6).toFixed(1)} MB with ${packages} packages in ${s(Date.now() - installed)}${installed - began > 2000 ? `, its packages in ${s(installed - began)}` : ""}`,
  );
}
if (process.argv[1] === import.meta.filename) {
  try {
    make(resolve(process.argv[2]), `${process.env.PARADISE_BASE ?? "/ui/"}native`);
  } catch (e) {
    console.error(`error: no phone preview\n${e.stdout ?? ""}${e.stderr ?? ""}${e.message}`);
    process.exit(1);
  }
}
