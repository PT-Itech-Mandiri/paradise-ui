import { mix } from "@/registry/paradise/lib/colour";
import type { Theme } from "@/registry/paradise/lib/theme";

/**
 * What the controls you feel are made of: matte moulded plastic, powder-coated steel and rubber. Depth comes from the side of a
 * cap in a darker tone of its own colour, one soft shadow under it, and the slot it moves in. Nothing shines: no streaks, no
 * white. The one light thing is an edge that is a tenth lighter than the cap.
 */
export type Tone = "red" | "navy" | "teal" | "yellow" | "cream" | "ink";
const WHITE = "#ffffff";
const BLACK = "#000000";
const DARK = "#15181e";
const caps = (t: Theme, tone: Tone): readonly [cap: string, on: string] => {
  const { background, foreground } = t.colors;
  if (tone === "red") return ["#d2181f", WHITE];
  if (tone === "navy") return ["#2a4f84", WHITE];
  if (tone === "teal") return ["#1f7672", WHITE];
  if (tone === "yellow") return ["#f0be00", DARK];
  if (tone === "ink") return [t.mode === "dark" ? "#4d515b" : "#3a3d44", WHITE];
  return [
    t.mode === "dark" ? mix(foreground, 0.84, background) : mix(background, 0.93, foreground),
    DARK,
  ];
};
/** A cap in all its colours: the paint, what is on it, the edge, the lower half, the side, the foot of the side. */
export function paintOf(t: Theme, tone: Tone) {
  const [cap, on] = caps(t, tone);
  return {
    cap,
    on,
    rim: mix(cap, 0.9, WHITE),
    dim: mix(cap, 0.92, BLACK),
    wall: mix(cap, 0.7, BLACK),
    foot: mix(cap, 0.54, BLACK),
  };
}
export type Paint = ReturnType<typeof paintOf>;
/** What holds the caps, from the colours of the project, so it is warm on a warm page and cool on a cool one. */
export function housingOf(t: Theme) {
  const { background: b, foreground: f } = t.colors;
  const dark = t.mode === "dark";
  const body = dark ? mix(b, 0.82, f) : mix(b, 0.87, f);
  const dim = dark ? mix(b, 0.72, BLACK) : mix(b, 0.76, f);
  return {
    body,
    dim,
    tray: dark ? mix(b, 0.7, BLACK) : mix(b, 0.78, f),
    slot: dark ? mix(b, 0.4, BLACK) : mix(f, 0.84, b),
    onSlot: dark ? mix(f, 0.86, b) : mix(b, 0.92, f),
    /** The plate a machine is mounted on. */
    plate: {
      backgroundColor: body,
      boxShadow: dark
        ? `inset 0px -2px 0px 0px ${dim}, 0px 1px 2px 0px rgba(0, 0, 0, 0.5), 0px 4px 12px 0px rgba(0, 0, 0, 0.4)`
        : `inset 0px -2px 0px 0px ${dim}, 0px 1px 2px 0px rgba(0, 0, 0, 0.18), 0px 4px 10px 0px rgba(0, 0, 0, 0.12)`,
    },
  };
}
/** A deep slot something moves in. */
export const DEEP = "inset 0px 2px 3px 0px rgba(0, 0, 0, 0.5)";
/** The soft shadow on the ground. */
export const groundOf = (t: Theme) =>
  t.mode === "dark" ? "0px 5px 10px 0px rgba(0, 0, 0, 0.65)" : "0px 5px 9px 0px rgba(0, 0, 0, 0.3)";
/** The top of a cap with the side under it. */
export const capOf = (p: Paint, depth: number) => ({
  backgroundColor: p.cap,
  boxShadow: `inset 0px 1px 0px 0px ${p.rim}, inset 0px -1px 0px 0px ${p.dim}, 0px ${depth}px 0px 0px ${p.wall}`,
});
/** Corners that follow the style, within what a moulded part can have. */
export const roundOf = (t: Theme, by: number, least: number, most: number) =>
  Math.max(least, Math.min(t.radius.control * by, most));
