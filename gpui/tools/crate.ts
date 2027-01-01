// crate.ts [--keep [--first]]: the crate as Cargo fetches it, in dist/cargo: a registry of plain files that any web server can hand out.
// A version that is online stays as it is, because the Cargo.lock of every app knows its checksum. With --keep the versions at
// our address come along, and it stops when what is in here has changed since and the version has not.
// An address that does not answer stops it too, or old versions could get lost. --first says that nothing is online yet.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { ADDRESS } from "../../address.ts";
import { CRATE } from "../../cli/starters/gpui.ts";

const HERE = resolve(import.meta.dirname, "..");
const OUT = resolve(HERE, "..", process.env.PARADISE_CARGO ?? "dist/cargo");
const NAME = "paradise-gpui";
/** Cargo's rule for where the line of a crate stands: its first two letters, the next two, its name. */
const INDEX = `${NAME.slice(0, 2)}/${NAME.slice(2, 4)}/${NAME}`;
const CRATES_IO = "https://github.com/rust-lang/crates.io-index";

const whole = readFileSync(join(HERE, "Cargo.toml"), "utf8");
/** Without what is only for us: the examples, what they need, and how we build them. */
const toml = whole
  .replace(/^publish = false\n/m, "")
  .replaceAll(/^\[(?:dev-dependencies|profile\.[^\]]*)\]\n[^[]*(?:\[(?!\w+[\].-])[^[]*)*/gm, "")
  .trimEnd();
const field = (name: string) => new RegExp(`^${name} = "([^"]+)"`, "m").exec(toml)?.[1] ?? "";
const version = field("version");
if (version !== CRATE)
  throw new Error(`Cargo.toml says ${version} and cli/starters/gpui.ts says ${CRATE}`);

const deps = (/^\[dependencies\]\n([^[]*(?:\[(?!\w+\])[^[]*)*)/m.exec(toml)?.[1] ?? "")
  .split("\n")
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => {
    const [, name, what = ""] = /^([\w-]+) = (.+)$/.exec(l) ?? [];
    const req = /^"([^"]+)"$/.exec(what)?.[1] ?? /version = "([^"]+)"/.exec(what)?.[1];
    if (!name || !req || /\b(?:path|git|registry|optional)\b/.test(what))
      throw new Error(`crate.ts cannot put this dependency into the index: ${l}`);
    return {
      name,
      req,
      features: [...(/features = \[([^\]]*)\]/.exec(what)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map(
        (m) => m[1],
      ),
      optional: false,
      default_features: !/default-features = false/.test(what),
      target: null,
      kind: "normal",
      registry: CRATES_IO,
    };
  });

const under = (dir: string): string[] =>
  readdirSync(join(HERE, dir))
    .sort()
    .flatMap((f) =>
      statSync(join(HERE, dir, f)).isDirectory() ? under(`${dir}/${f}`) : [`${dir}/${f}`],
    );
/** The same files always make the same archive: no dates and no names of whoever built it. */
function tar(files: [string, Uint8Array][]) {
  const body: Buffer[] = [];
  for (const [name, data] of files) {
    const path = `${NAME}-${version}/${name}`;
    if (path.length > 99) throw new Error(`${path} is too long for a crate`);
    const head = Buffer.alloc(512);
    head.write(path, 0);
    head.write("0000644\0" + "0000000\0".repeat(2), 100);
    head.write(`${data.length.toString(8).padStart(11, "0")}\0${"0".repeat(11)}\0        0`, 124);
    head.write("ustar\0" + "00", 257);
    head.write(
      `${head
        .reduce((a, b) => a + b, 0)
        .toString(8)
        .padStart(6, "0")}\0 `,
      148,
    );
    body.push(head, Buffer.from(data), Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  return Buffer.concat([...body, Buffer.alloc(1024)]);
}
const files = ["LICENSE", "README.md", "THIRD-PARTY.md", ...under("assets"), ...under("src")];
const plain = tar([
  ["Cargo.toml", Buffer.from(`${toml}\n`)],
  ...files.map((f): [string, Uint8Array] => [f, readFileSync(join(HERE, f))]),
]);
let crate: Buffer = gzipSync(plain, { level: 9 });

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, INDEX, ".."), { recursive: true });
const sha = (data: Uint8Array) => createHash("sha256").update(data).digest("hex");
const file = (v: string) => `${NAME}-${v}.crate`;
const lines = new Map<string, string>();
if (process.argv.includes("--keep")) {
  const get = async (path: string) => {
    const url = `${ADDRESS}/cargo/${path}`;
    const r = await fetch(url).catch(() => null);
    if (r?.ok) return Buffer.from(await r.arrayBuffer());
    if (r?.status === 404 || process.argv.includes("--first")) return null;
    throw new Error(
      `${url} says ${r?.status ?? "nothing"}, so it is not known which versions are online. Before the very first time, build with FIRST=1.`,
    );
  };
  for (const line of (await get(INDEX))?.toString().trim().split("\n") ?? []) {
    const { vers, cksum } = JSON.parse(line) as { vers: string; cksum: string };
    const old = await get(file(vers));
    if (!old || sha(old) !== cksum)
      throw new Error(`${file(vers)} is not what the index online says`);
    if (vers === version) {
      if (!gunzipSync(old).equals(plain))
        throw new Error(
          `${NAME} ${version} is online and has changed in here since. Raise the version in gpui/Cargo.toml and in cli/starters/gpui.ts.`,
        );
      crate = old;
    }
    lines.set(vers, line);
    writeFileSync(join(OUT, file(vers)), old);
  }
}
lines.set(
  version,
  JSON.stringify({
    name: NAME,
    vers: version,
    deps,
    cksum: sha(crate),
    features: {},
    yanked: false,
    rust_version: field("rust-version"),
  }),
);
writeFileSync(join(OUT, file(version)), crate);
writeFileSync(join(OUT, INDEX), `${[...lines.values()].join("\n")}\n`);
writeFileSync(
  join(OUT, "config.json"),
  `${JSON.stringify({ dl: `${ADDRESS}/cargo/{crate}-{version}.crate` })}\n`,
);
console.log(
  `${NAME} ${version}: ${files.length + 1} files, ${Math.round(crate.length / 1024)} KB, ${lines.size} version${lines.size > 1 ? "s" : ""}`,
);
