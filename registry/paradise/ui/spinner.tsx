import { IconLoader2 } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";

/** For a button, a field or a line of text. A larger place takes one of the loaders. */
export function Spinner({
  className,
  label = "Loading",
  ...props
}: React.ComponentProps<"svg"> & { label?: string }) {
  return (
    <IconLoader2
      data-slot="spinner"
      role="status"
      aria-label={label}
      className={cn(
        "size-4.5 animate-spin motion-reduce:animate-[spin_3s_linear_infinite]",
        className,
      )}
      {...props}
      ref={undefined}
    />
  );
}

const SIZES = { sm: "size-4.5", default: "size-8", lg: "size-14", xl: "size-24" } as const;
/** The same for a loader that is longer than high. */
const WIDE = { sm: "w-14", default: "w-28", lg: "w-40", xl: "w-60" } as const;
export type LoaderProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Another size: `className="size-20"`. */
  size?: keyof typeof SIZES;
  /** `text` is the colour of the words around it, `theme` the colours of the theme. */
  tone?: "text" | "theme";
  /** 1 as drawn, 2 twice as fast. */
  speed?: number;
  /** How far it is, 0 to 100. Leave it out, or null, while nobody knows. */
  value?: number | null;
  /** What a screen reader says. */
  label?: string;
};
/** Without movement it stays as drawn and only breathes. */
const CALM = `@media (prefers-reduced-motion:reduce){.pd-loader:not([data-value]){animation:pd-loader-calm 3s ease-in-out infinite}}
@keyframes pd-loader-calm{50%{opacity:.55}}`;
/** What all loaders share. The drawing, its movement and its colours come from `loader-*`. */
export function Loader({
  name,
  css,
  box,
  tones,
  wide = false,
  size = "default",
  tone = "text",
  speed = 1,
  value,
  label = "Loading",
  className,
  style,
  children,
  ...props
}: LoaderProps & {
  name: string;
  css: string;
  box: string;
  tones: readonly string[];
  wide?: boolean;
  children: React.ReactNode;
}) {
  const known = typeof value === "number" ? Math.min(100, Math.max(0, value)) : undefined;
  const vars = {
    "--l-speed": speed,
    ...(known === undefined ? {} : { "--l-value": known / 100 }),
    ...(tone === "theme" ? Object.fromEntries(tones.map((t, i) => [`--l-${i + 1}`, t])) : {}),
  } as React.CSSProperties;
  return (
    <span
      data-slot="loader"
      role={known === undefined ? "status" : "progressbar"}
      aria-label={known === undefined ? undefined : label}
      aria-valuemin={known === undefined ? undefined : 0}
      aria-valuemax={known === undefined ? undefined : 100}
      aria-valuenow={known === undefined ? undefined : Math.round(known)}
      className={cn("inline-block shrink-0 align-middle", (wide ? WIDE : SIZES)[size], className)}
      style={{
        ...vars,
        ...(wide ? { aspectRatio: box.split(" ").slice(2).join("/") } : {}),
        ...style,
      }}
      {...props}
    >
      <style href="pd-loader" precedence="paradise">
        {CALM}
      </style>
      <style href={`pd-loader-${name}`} precedence="paradise">
        {css}
      </style>
      <svg
        aria-hidden
        viewBox={box}
        fill="var(--l-1,currentColor)"
        data-value={known}
        className={`pd-loader pd-loader-${name} block size-full overflow-visible`}
      >
        {children}
      </svg>
      {known === undefined && <span className="sr-only">{label}</span>}
    </span>
  );
}
