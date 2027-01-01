// loaders.mts [check]: writes registry/paradise/ui/loader-*.tsx for the loaders that are only a drawing, from shared/loaders, so
// that a loader is drawn once for the web and the phone. `check` only compares. Ring, flange and bar are written by hand.
import { readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join, resolve } from "node:path";
import type { Part, Spinner } from "../../shared/loaders/kit.ts";
import { LOADERS } from "../../docs/loaders.ts";

// shared/ leaves `.ts` out of its imports.
registerHooks({
  resolve(name, context, next) {
    try {
      return next(name, context);
    } catch (e) {
      if (!name.startsWith(".")) throw e;
      return next(`${name}.ts`, context);
    }
  },
});
const { SPINNERS } = (await import("../../shared/loaders/spinners.ts")) as {
  SPINNERS: readonly Spinner[];
};
const { pathOf } =
  (await import("../../shared/loaders/kit.ts")) as typeof import("../../shared/loaders/kit.ts");

const MADE = ["dots", "fitting", "gauge", "kawung", "loop", "nut", "wheel"];
const THEME: Record<string, string> = {
  "#ed1c24": "primary",
  "#f5c400": "chart4",
  "#9aa0a8": "mutedForeground",
  "#3f74d8": "info",
  "#1fa3a0": "success",
};
const round = (n: number) => +n.toFixed(3);
/** The box and the corner of a rounded rectangle, which is all a drawing is ever cut to. */
function rect(d: string): number[] {
  const ends = [...d.matchAll(/([MLA])([^MLAZ]*)/g)].map(([, , rest = ""]) =>
    (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).slice(-2).map(Number),
  );
  const x = ends.map((e) => e[0]!);
  const y = ends.map((e) => e[1]!);
  const corner = Number(/A(\d*\.?\d+)/.exec(d)?.[1] ?? 0);
  return [
    Math.min(...x),
    Math.min(...y),
    Math.max(...x) - Math.min(...x),
    Math.max(...y) - Math.min(...y),
    corner,
  ].map(round);
}
const data = (p: Part): object => ({
  ...(p.shape && { d: pathOf(p.shape, p.ends) }),
  ...(p.fill && { fill: p.fill }),
  ...(p.line && { line: p.line, ...(p.butt && { butt: true }) }),
  ...(p.opacity && { opacity: p.opacity }),
  ...(p.about && { about: p.about }),
  ...(p.turned && { turned: p.turned }),
  ...(p.within && { clip: rect(pathOf(p.within)) }),
  ...(p.name && { name: p.name }),
  ...(p.moves?.length && {
    moves: p.moves.map((m) => ({
      ...m,
      keys: m.keys.map(([at, v, ease]) => [round(at), round(v), ...(ease ? [ease] : [])]),
    })),
  }),
  ...(p.parts && { parts: p.parts.map(data) }),
});
const pascal = (s: string) => s.replace(/(^|-)(\w)/g, (_, _d, c: string) => c.toUpperCase());

function part(id: string) {
  const s = SPINNERS.find((one) => one.id === id);
  const doc = LOADERS[id];
  if (!s || !doc) throw new Error(`shared/loaders has no spinner ${id}`);
  const box = s.box ?? [-50, -50, 100, 100];
  if (box[0] !== -box[2] / 2 || box[1] !== -box[3] / 2)
    throw new Error(`${id}: a phone turns about the middle, so the box has to be around 0 0`);
  const tones = s.colours.map((c) => {
    const name = THEME[c];
    if (!name) throw new Error(`${id} has a colour the theme does not know: ${c}`);
    return name;
  });
  const value = doc.value;
  return `// Drawn once, in shared/loaders. Written by native/tools/loaders.mts.
import { type Drawing, Drawn } from "@/registry/paradise/lib/drawing";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const DRAWING: Drawing = ${JSON.stringify({
    seconds: s.seconds,
    box: [box[2], box[3]],
    tones,
    parts: s.parts.map(data),
  })};
/** ${doc.about} */
export function Loader${pascal(id)}(props: ${value ? "LoaderProps" : 'Omit<LoaderProps, "value">'}) {
  return (
    <Loader box={DRAWING.box} {...props}>
      {(d) => <Drawn drawing={DRAWING} {...d} />}
    </Loader>
  );
}
`;
}
const files = MADE.map(
  (id) =>
    [resolve(import.meta.dirname, `../registry/paradise/ui/loader-${id}.tsx`), part(id)] as const,
);
if (process.argv[2] === "check") {
  const old = files.filter(([f, text]) => {
    try {
      return readFileSync(f, "utf8") !== text;
    } catch {
      return true;
    }
  });
  if (old.length) {
    console.error(`Run node tools/loaders.mts. Old: ${old.map(([f]) => join(f)).join(", ")}`);
    process.exit(1);
  }
} else for (const [f, text] of files) writeFileSync(f, text);
console.log(`${files.length} loaders`);
