/**
 * Class names that many components share. They read the values of the style (`--r-*`, `--bw-*`, `--sh-*`, `--h-*`), so a
 * change here or in the theme reaches everything.
 */
/** The ring of the keyboard: a line with a gap, so it shows on every ground. */
export const focus =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
/** The same ring on something that holds the field, such as a group with an icon. */
export const focusWithin =
  "outline-none has-[[data-control]:focus-visible]:outline-2 has-[[data-control]:focus-visible]:outline-offset-1 has-[[data-control]:focus-visible]:outline-ring";
/** At least 44 pixels to touch, without looking larger. */
export const touch =
  "relative pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 pointer-coarse:after:-translate-1/2";
/** What a button does under the hand. */
export const press =
  "transition-[background-color,border-color,color,box-shadow,transform,translate,scale,opacity] duration-(--t-fast) ease-(--ease) active:not-data-disabled:translate-(--press-shift) active:not-data-disabled:translate-y-(--press-drop) active:not-data-disabled:scale-(--press-scale) motion-reduce:transform-none motion-reduce:transition-none motion-reduce:translate-0! motion-reduce:scale-100!";
/** A box to type or choose in. */
export const field =
  "border-solid border-input bg-(--field,var(--card)) text-foreground rounded-(--r-field) border-(length:--bw-field) pointer-coarse:min-h-10 shadow-(--sh-field) transition-colors duration-(--t-fast) placeholder:text-muted-foreground hover:not-data-disabled:border-foreground/70 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:border-destructive aria-invalid:border-destructive data-readonly:bg-muted [&:is(input,textarea):read-only]:bg-muted";
/** Sixteen pixels where a finger types, or the phone zooms in. */
export const fieldText = "text-(length:--fs-control) pointer-coarse:text-base";
/** What opens over the page. */
export const popup =
  "border-solid border-edge bg-popover text-popover-foreground rounded-(--r-pop) border-(length:--bw-pop) shadow-(--sh-pop) outline-none origin-(--transform-origin) transition-[opacity,translate,scale] duration-(--t-pop) ease-(--ease) data-starting-style:opacity-0 data-starting-style:scale-(--pop-scale) data-[side=bottom]:data-starting-style:-translate-y-(--pop-shift) data-[side=top]:data-starting-style:translate-y-(--pop-shift) data-ending-style:opacity-0 data-ending-style:duration-100 data-instant:transition-none motion-reduce:translate-none! motion-reduce:scale-none!";
/** A line in a menu or a list. */
export const item =
  "relative flex min-h-(--h-item) cursor-default items-center gap-2.5 rounded-(--r-item) px-2.5 py-1 text-(length:--fs-control) outline-none select-none pointer-coarse:min-h-11 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5";
/** The name above a group of lines. */
export const itemLabel =
  "px-2.5 pt-2 pb-1 text-(length:--fs-small) font-semibold text-muted-foreground";
/** A line between groups. */
export const itemLine = "-mx-1 my-1 h-px bg-border";
