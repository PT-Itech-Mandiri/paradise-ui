/**
 * Class names that many components share. They read the values of the style (`--r-*`, `--bw-*`, `--sh-*`, `--h-*`), so a
 * change here or in the theme reaches everything.
 */
/** The ring of the keyboard: a line with a gap, so it shows on every ground. */
export const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
/** The same ring on something that holds the field, such as a group with an icon. */
export const focusWithin =
  "has-[[data-control]:focus-visible]:outline-2 has-[[data-control]:focus-visible]:outline-offset-1 has-[[data-control]:focus-visible]:outline-ring";
/** At least 44 pixels to touch, without looking larger. */
export const touch =
  "relative pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 pointer-coarse:after:-translate-1/2";
/** What a button does under the hand: down at once, up a little slower. How far and how dark is up to the style. */
export const press =
  "transition-[background-color,border-color,color,box-shadow,translate,scale,opacity,filter] duration-(--m-fast) ease-(--ease) active:not-data-disabled:duration-(--m-press) active:not-data-disabled:translate-(--m-press-shift) active:not-data-disabled:translate-y-(--m-press-drop) active:not-data-disabled:scale-(--m-press-scale) active:not-data-disabled:brightness-(--press-tone)";
/** The same for something small that only changes its tone, such as a cross in a field. */
export const pressSmall =
  "transition-[background-color,color,scale] duration-(--m-fast) ease-(--ease) active:not-data-disabled:duration-(--m-press) active:not-data-disabled:scale-90";
/** A box to type or choose in. */
export const field =
  "border-solid border-input bg-(--field,var(--card)) text-foreground rounded-(--r-field) border-(length:--bw-field) pointer-coarse:min-h-10 shadow-(--sh-field) transition-colors duration-(--m-fast) placeholder:text-muted-foreground hover:not-data-disabled:border-foreground/70 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:border-destructive aria-invalid:border-destructive data-readonly:bg-muted [&:is(input,textarea):read-only]:bg-muted";
/** Sixteen pixels where a finger types, or the phone zooms in. */
export const fieldText = "text-(length:--fs-control) pointer-coarse:text-base";
/**
 * What opens over the page. It grows from what opened it and goes the same way, quicker. From the keyboard it is there at once,
 * and closing always fades from where it is.
 *
 * The browser moves it, no script does: `starting:` is where it comes from and `data-closed` where it goes, so what is open rests in
 * full view even when the page is too busy to run a line. Base UI holds a popup at `data-starting-style` until its next frame, with
 * `transition: none` on the element. Hence no `data-starting-style` here, and the `!`.
 */
export const popup =
  "border-solid border-edge bg-popover text-popover-foreground rounded-(--r-pop) border-(length:--bw-pop) shadow-(--sh-pop) outline-none origin-(--transform-origin) transition-[opacity,translate,scale]! duration-(--pop-time)! ease-(--ease)! [--pop-time:var(--m-pop)] starting:opacity-0 starting:scale-(--m-pop-scale) starting:data-[side=bottom]:-translate-y-(--m-pop-shift) starting:data-[side=top]:translate-y-(--m-pop-shift) starting:data-[side=right]:-translate-x-(--m-pop-shift) starting:data-[side=left]:translate-x-(--m-pop-shift) data-closed:pointer-events-none data-closed:opacity-0 data-closed:scale-(--m-pop-scale) data-closed:[--pop-time:var(--m-out)] data-open:data-instant:[--pop-time:0ms] data-[instant=group]:[--pop-time:0ms]!";
/** What is inside a dialog or a drawer comes a moment after its box. */
export const beat =
  "transition-[opacity,translate] duration-(--m-box) delay-(--m-beat) ease-(--ease-glide) starting:translate-y-[calc(var(--m-box-shift)*0.6)] starting:opacity-0";
/** A line in a menu or a list. In a box with a `Glide` the box draws the ground and sets `--row` to nothing. */
export const item =
  "relative flex min-h-(--h-item) cursor-default items-center gap-2.5 rounded-(--r-item) px-2.5 py-1 text-(length:--fs-control) outline-none select-none pointer-coarse:min-h-11 data-highlighted:bg-(--row,var(--accent)) data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5";
/** The box round such lines, and the look of the ground that glides in it. */
export const itemBox = "relative isolate data-glides:[--row:transparent]";
export const itemGround = "rounded-(--r-item) bg-accent data-[tone=danger]:bg-destructive-soft";
/** The tick of a chosen line. */
export const itemTick =
  "transition-[opacity,scale] duration-(--m-fast) ease-(--ease) data-starting-style:scale-(--m-tick) data-starting-style:opacity-0 data-ending-style:scale-(--m-tick) data-ending-style:opacity-0";
/** What folds: its height glides, as grid and clip cannot do for a panel that measures itself. Give it that height. */
export const room =
  "overflow-clip transition-[height,opacity] duration-[var(--m-glide),var(--m-pop)] ease-(--ease-glide) data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0";
/** Text that scrolls in a box: a line at the edge where there is more of it. Two flat grounds go along and cover the line at the end. */
export const more =
  "bg-[linear-gradient(var(--popover),var(--popover)),linear-gradient(var(--popover),var(--popover)),linear-gradient(var(--border),var(--border)),linear-gradient(var(--border),var(--border))] bg-no-repeat [background-attachment:local,local,scroll,scroll] [background-position:top,bottom,top,bottom] [background-size:100%_6px,100%_6px,100%_1px,100%_1px]";
/** Buttons under a dialog: on a phone they stand over each other, and a long word may take two lines. */
export const actions =
  "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end [@media_(height<24rem)]:flex-row [@media_(height<24rem)]:justify-end max-sm:[&_[data-slot=button]]:h-auto max-sm:[&_[data-slot=button]]:min-h-(--h-md) max-sm:[&_[data-slot=button]]:py-1.5 max-sm:[&_[data-slot=button]_span]:whitespace-normal";
/** The name above a group of lines. */
export const itemLabel =
  "px-2.5 pt-2 pb-1 text-(length:--fs-small) font-semibold text-muted-foreground";
/** A line between groups. */
export const itemLine = "-mx-1 my-1 h-px bg-border";
