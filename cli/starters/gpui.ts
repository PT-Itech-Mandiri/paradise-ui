import { type Look, Stop } from "../data.ts";
import type { Context, Starter } from "../starter.ts";

/** The version of `gpui/Cargo.toml`. `gpui/tools/crate.ts` stops when the two differ. */
export const CRATE = "0.1.0";
const GPUI = "0.3.0";
const RUST = "1.100";
const NEEDS: Record<string, string> = {
  gpui: `{ version = "=${GPUI}", default-features = false }`,
  gpui_platform: `{ version = "=${GPUI}", default-features = false, features = ["font-kit", "wayland", "x11"] }`,
  "paradise-gpui": `{ version = "${CRATE}", registry = "paradise" }`,
};
/** What stands for a crate under [dependencies]: `name = ...`, `name.workspace = true` or a table of its own. */
function dependency(toml: string, name: string) {
  const table = new RegExp(`^\\[dependencies\\.${name}\\]\\n([^[]*)`, "m").exec(toml)?.[1];
  const all = /^\[dependencies\]\n([\s\S]*?)(?=^\[|(?![\s\S]))/m.exec(toml)?.[1] ?? "";
  return table ?? new RegExp(`^${name}(?:\\s*=|\\.)(.*)`, "m").exec(all)?.[1] ?? null;
}
function crates(c: Context) {
  const toml = c.read("Cargo.toml");
  if (!/^\[package\]/m.test(toml))
    throw new Stop(
      "This Cargo.toml only binds other crates together. Go into the folder of the one that opens the window.",
    );
  const own = dependency(toml, "gpui");
  if (own && !/\bworkspace\b/.test(own) && !own.includes(GPUI))
    throw new Stop(
      `This project takes gpui from somewhere else: gpui = ${own.trim()}\nParadise UI for GPUI needs gpui ${GPUI} from crates.io, and one program cannot hold two GPUIs. Nothing was changed.`,
    );
  if (own && /\bworkspace\b/.test(own))
    c.say(`gpui comes from the workspace here. It has to be ${GPUI} from crates.io there.`);
  const lines = Object.entries(NEEDS)
    .filter(([name]) => dependency(toml, name) === null)
    .map(([name, what]) => `${name} = ${what}\n`)
    .join("");
  if (!lines) return;
  c.put(
    "Cargo.toml",
    /^\[dependencies\]\n/m.test(toml)
      ? toml.replace(/^\[dependencies\]\n/m, (all) => all + lines)
      : `${toml.trimEnd()}\n\n[dependencies]\n${lines}`,
  );
}
const gpui: Starter = {
  setup(c) {
    crates(c);
    const at = ".cargo/config.toml";
    const was = c.has(at) ? c.read(at) : "";
    if (!was.includes("[registries.paradise]"))
      c.put(
        at,
        `${was && `${was.trimEnd()}\n\n`}# Where Cargo finds paradise-gpui. The other crates come from crates.io as always.\n[registries.paradise]\nindex = "sparse+${c.data.address}/cargo/"\n`,
      );
    if (c.has("src/main.rs") && !/paradise_gpui|"Hello, world!"/.test(c.read("src/main.rs")))
      c.say(
        "In src/main.rs call paradise_gpui::init(Look::default(), cx) once, and open your window with paradise_gpui::open.",
      );
  },
  example(c) {
    c.edit(
      "Cargo.toml",
      (t) =>
        `${t.replace(/^edition = .*\n/m, `$&# GPUI ${GPUI} does not compile on Linux with an older one.\nrust-version = "${RUST}"\n`).trimEnd()}

# Lines in a backtrace and nothing more. All of it takes several gigabytes on the disk.
[profile.dev]
debug = "line-tables-only"

[profile.release]
lto = "thin"
codegen-units = 4
strip = true
panic = "abort"
`,
    );
    c.copy("gpui/files");
    c.put("src/first.rs", first(c.look));
  },
};
export default gpui;

const word = (id: string) => id.replace(/^./, (l) => l.toUpperCase());
const first = (
  look: Look,
) => `use paradise_gpui::{AccentId, ${look.density ? "DensityId, " : ""}Look, Mode, StyleId};

/// How the app looks before anybody chooses. An app with one fixed look needs only this, and not \`look.rs\`.
pub const FIRST: Look = Look {
    style: StyleId::${word(look.style)},
    accent: AccentId::${word(look.accent)},
    density: ${look.density ? `Some(DensityId::${word(look.density)})` : "None"},
    mode: Mode::${look.mode === "dark" ? "Dark" : "System"},
};
`;
