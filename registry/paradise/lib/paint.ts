/**
 * What the controls you feel are made of: matte moulded plastic, powder-coated steel and rubber. Depth comes from the side
 * of a cap in a darker tone of its own colour, one soft shadow under it, and the slot it moves in. Nothing shines: no
 * streaks, no white. The one light thing is an edge that is a tenth lighter than the cap, and a test holds it to that.
 */
export const TONE = {
  red: "[--cap:#d2181f] [--on:#fff]",
  navy: "[--cap:#2a4f84] [--on:#fff]",
  teal: "[--cap:#1f7672] [--on:#fff]",
  yellow: "[--cap:#f0be00] [--on:#15181e]",
  cream:
    "[--cap:color-mix(in_oklab,var(--background)_93%,var(--foreground))] [--on:#15181e] dark:[--cap:color-mix(in_oklab,var(--foreground)_84%,var(--background))]",
  ink: "[--cap:#3a3d44] [--on:#fff] dark:[--cap:#4d515b]",
};
export type Tone = keyof typeof TONE;
/** The other colours of a cap, from its paint: the edge, the lower half, the side, the foot of the side. */
export const paint =
  "[--rim:color-mix(in_oklab,var(--cap)_90%,white)] [--dim:color-mix(in_oklab,var(--cap)_92%,black)] [--wall:color-mix(in_oklab,var(--cap)_70%,black)] [--foot:color-mix(in_oklab,var(--cap)_54%,black)]";
/** What holds the caps, from the colours of the project, so it is warm on a warm page and cool on a cool one. */
export const housing =
  "[--body:color-mix(in_oklab,var(--background)_87%,var(--foreground))] [--body-dim:color-mix(in_oklab,var(--background)_76%,var(--foreground))] [--tray:color-mix(in_oklab,var(--background)_78%,var(--foreground))] [--slot:color-mix(in_oklab,var(--foreground)_84%,var(--background))] [--on-slot:color-mix(in_oklab,var(--background)_92%,var(--foreground))] [--line:color-mix(in_oklab,var(--foreground)_55%,var(--background))] dark:[--body:color-mix(in_oklab,var(--background)_82%,var(--foreground))] dark:[--body-dim:color-mix(in_oklab,var(--background)_72%,black)] dark:[--tray:color-mix(in_oklab,var(--background)_70%,black)] dark:[--slot:color-mix(in_oklab,var(--background)_40%,black)] dark:[--on-slot:color-mix(in_oklab,var(--foreground)_86%,var(--background))]";
/** A deep slot something moves in, and a shallow tray keys lie in. */
export const slot = "bg-(--slot) shadow-[inset_0_2px_3px_rgb(0_0_0/0.5)]";
export const tray =
  "bg-(--tray) shadow-[inset_0_2px_3px_rgb(0_0_0/0.2)] dark:shadow-[inset_0_2px_3px_rgb(0_0_0/0.6)]";
/** The plate a machine is mounted on. */
export const plate =
  "bg-(--body) shadow-[inset_0_-2px_0_var(--body-dim),0_1px_2px_rgb(0_0_0/0.18),0_4px_10px_rgb(0_0_0/0.12)] dark:shadow-[inset_0_-2px_0_var(--body-dim),0_1px_2px_rgb(0_0_0/0.5),0_4px_12px_rgb(0_0_0/0.4)]";
/** The top of a cap with the side under it. `--depth` is how high it stands. */
export const cap =
  "bg-(--cap) text-(--on) shadow-[inset_0_1px_0_var(--rim),inset_0_-1px_0_var(--dim),0_var(--depth,4px)_0_var(--wall)]";
/** The soft shadow on the ground. It lies in its own layer, so that only its opacity has to change. */
export const ground = "shadow-[0_5px_9px_rgb(0_0_0/0.3)] dark:shadow-[0_5px_10px_rgb(0_0_0/0.65)]";
/** Corners that follow the style of the page, within what a moulded part can have. */
export const round = "[--round:clamp(3px,var(--r-control)*1.2,15px)]";
/** The ring of the keyboard. */
export const ring =
  "outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring";
/** No blue flash, no selected words, no wait for a second tap. */
export const hand = "touch-manipulation select-none [-webkit-tap-highlight-color:transparent]";
/** 44 pixels for a finger, without looking larger. */
export const finger =
  "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:h-full pointer-coarse:after:min-h-11 pointer-coarse:after:w-full pointer-coarse:after:min-w-11 pointer-coarse:after:-translate-1/2";
