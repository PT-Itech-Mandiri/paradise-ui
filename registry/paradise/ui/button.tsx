"use client";
import { Button as Primitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { focus, press, touch } from "@/registry/paradise/lib/look";
import { Spinner } from "@/registry/paradise/ui/spinner";

/** A cap on its own side: `--face` is the colour it is made of. The side is a darker tone of it, and goes in with a press. */
const raised =
  "border-(--fill-line) shadow-[inset_0_var(--rim)_0_color-mix(in_oklab,var(--face)_90%,white),0_var(--wall)_0_color-mix(in_oklab,var(--face)_72%,black),var(--sh-control)] hover:not-data-disabled:shadow-[inset_0_var(--rim)_0_color-mix(in_oklab,var(--face)_90%,white),0_var(--wall)_0_color-mix(in_oklab,var(--face)_72%,black),var(--sh-lift)] hover:not-data-disabled:not-active:translate-(--lift-shift) active:not-data-disabled:shadow-[inset_0_0_0_0_transparent,0_max(0px,var(--wall)-var(--press-drop))_0_color-mix(in_oklab,var(--face)_72%,black),var(--sh-press)]";
export const buttonVariants = cva(
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-(--r-control) border-(length:--bw-control) border-transparent bg-clip-border text-(length:--fs-control) font-(weight:--w-label) whitespace-nowrap select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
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

/** `loading` keeps the width and the focus, and tells a screen reader that it is busy. */
export function Button({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  ...props
}: Primitive.Props & VariantProps<typeof buttonVariants> & { loading?: boolean }) {
  return (
    <Primitive
      data-slot="button"
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      className={cn(
        buttonVariants({ variant, size }),
        loading && "data-disabled:opacity-100",
        className,
      )}
      {...props}
    >
      {loading ? (
        <>
          <span className="inline-flex items-center gap-[inherit] opacity-0">{children}</span>
          <Spinner className="absolute" />
        </>
      ) : (
        children
      )}
    </Primitive>
  );
}
