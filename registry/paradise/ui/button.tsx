"use client";
import { Button as Primitive } from "@base-ui/react/button";
import { IconCheck, IconX } from "@tabler/icons-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import * as React from "react";
import { focus, press, touch } from "@/registry/paradise/lib/look";
import { Spinner } from "@/registry/paradise/ui/spinner";

/** A cap on its own side: `--face` is the colour it is made of. The side is a darker tone of it, and goes in with a press. */
const raised =
  "border-(--fill-line) shadow-[inset_0_var(--rim)_0_color-mix(in_oklab,var(--face)_90%,white),0_var(--wall)_0_color-mix(in_oklab,var(--face)_72%,black),var(--sh-control)] hover:not-data-disabled:shadow-[inset_0_var(--rim)_0_color-mix(in_oklab,var(--face)_90%,white),0_var(--wall)_0_color-mix(in_oklab,var(--face)_72%,black),var(--sh-lift)] hover:not-data-disabled:not-active:translate-(--m-lift-shift) active:not-data-disabled:shadow-[inset_0_0_0_0_transparent,0_max(0px,var(--wall)-var(--m-press-drop))_0_color-mix(in_oklab,var(--face)_72%,black),var(--sh-press)]";
export const buttonVariants = cva(
  cn(
    "inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-(--r-control) border-(length:--bw-control) border-transparent bg-clip-border text-(length:--fs-control) font-(weight:--w-label) whitespace-nowrap select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
    focus,
    press,
    touch,
  ),
  {
    variants: {
      variant: {
        default: cn(
          raised,
          "[--face:var(--primary)] bg-primary text-primary-foreground hover:not-data-disabled:bg-primary-hover",
        ),
        secondary: cn(
          raised,
          "[--face:var(--secondary)] bg-secondary text-secondary-foreground hover:not-data-disabled:bg-[color-mix(in_oklab,var(--secondary)_90%,var(--foreground))]",
        ),
        outline: cn(
          raised,
          "[--face:var(--raise)] border-edge bg-(--raise) text-card-foreground hover:not-data-disabled:bg-accent aria-expanded:bg-accent data-pressed:bg-accent",
        ),
        ghost:
          "text-foreground hover:not-data-disabled:bg-accent aria-expanded:bg-accent data-pressed:bg-accent",
        destructive: cn(
          raised,
          "[--face:var(--destructive-soft)] bg-destructive-soft text-destructive hover:not-data-disabled:bg-[color-mix(in_oklab,var(--destructive-soft)_88%,var(--destructive))]",
        ),
        link: "h-auto! px-0! text-link underline decoration-1 underline-offset-4 hover:not-data-disabled:decoration-2",
      },
      size: {
        sm: "h-(--h-sm) gap-1.5 px-[calc(var(--pad-control)*0.75)] text-(length:--fs-small) [&_svg:not([class*='size-'])]:size-4",
        default: "h-(--h-md) px-(--pad-control)",
        lg: "h-(--h-lg) gap-2.5 px-[calc(var(--pad-control)*1.4)] text-base [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-(--h-sm) [&_svg:not([class*='size-'])]:size-4",
        icon: "size-(--h-md)",
        "icon-lg": "size-(--h-lg) [&_svg:not([class*='size-'])]:size-5.5",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

/** Words that are longer than the button may be end in dots. `Send {n} mails` stays one piece. */
function cut(children: React.ReactNode) {
  const all: React.ReactNode[] = [];
  for (const c of React.Children.toArray(children)) {
    const before = all.at(-1);
    if (typeof c === "string" || typeof c === "number")
      if (typeof before === "string") all[all.length - 1] = before + c;
      else all.push(String(c));
    else all.push(c);
  }
  return all.map((c, i) =>
    typeof c === "string" ? (
      // oxlint-disable-next-line react/no-array-index-key
      <span key={i} className="min-w-0 truncate">
        {c}
      </span>
    ) : (
      c
    ),
  );
}
export type ButtonState = "idle" | "loading" | "done" | "error";
const SIGN = {
  loading: <Spinner />,
  done: <IconCheck aria-hidden stroke={2.8} />,
  error: <IconX aria-hidden stroke={2.8} />,
};
/**
 * `loading` keeps the width and the focus, and tells a screen reader that it is busy. `state` also shows how it ended: give it
 * what `useWork` says. The words come back when it is `idle` again.
 */
export function Button({
  className,
  variant,
  size,
  loading = false,
  state = loading ? "loading" : "idle",
  stateLabel = { done: "Done", error: "That did not work" },
  disabled,
  children,
  ...props
}: Primitive.Props &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
    state?: ButtonState;
    /** Read aloud with the tick and the cross. */
    stateLabel?: { done: string; error: string };
  }) {
  const busy = state === "loading";
  const words = cut(children);
  // The words only get a box of their own once there is something to show in their place, and keep it so they can come back.
  const [boxed, setBoxed] = React.useState(state !== "idle");
  if (state !== "idle" && !boxed) setBoxed(true);
  const [sign, setSign] = React.useState<Exclude<ButtonState, "idle">>("loading");
  if (state !== "idle" && state !== sign) setSign(state);
  return (
    <Primitive
      data-slot="button"
      data-state={state === "idle" ? undefined : state}
      disabled={disabled || busy}
      focusableWhenDisabled={busy}
      aria-busy={busy || undefined}
      className={cn(
        buttonVariants({ variant, size }),
        busy && "data-disabled:opacity-100",
        state === "error" && "animate-[paradise-shake_calc(var(--m-box)*1.2)_ease-out]",
        className,
      )}
      {...props}
    >
      {boxed ? (
        <>
          <span
            className={cn(
              "flex min-w-0 flex-1 items-[inherit] justify-[inherit] gap-[inherit] transition-[opacity,scale] duration-(--m-fast) ease-(--ease) [flex-direction:inherit]",
              state !== "idle" &&
                "scale-(--m-tick) opacity-0 duration-(--m-out) starting:scale-100 starting:opacity-100",
            )}
          >
            {words}
          </span>
          <span
            key={sign}
            className={cn(
              "absolute inset-0 flex items-center justify-center transition-[opacity,scale] duration-(--m-fast) ease-(--ease) starting:scale-(--m-tick) starting:opacity-0",
              state === "idle" && "scale-(--m-tick) opacity-0 duration-(--m-out)",
            )}
          >
            {SIGN[sign]}
            {(state === "done" || state === "error") && (
              <span className="sr-only">{stateLabel[state]}</span>
            )}
          </span>
        </>
      ) : (
        words
      )}
    </Primitive>
  );
}
