"use client";
import { cn } from "cn";
import * as React from "react";
import { type TiltOptions, useTilt } from "@/registry/paradise/hooks/use-tilt";
import { focus } from "@/registry/paradise/lib/look";

type Layer = { el: HTMLElement; depth: number };
const Layers = React.createContext<Set<Layer> | null>(null);

/**
 * A quiet film of colour that is printed on a card. `film` gets clearer the further the card is turned, `sheet` slides under
 * it. With `picture` only the dark parts of that picture are foil.
 */
export function Foil({
  film,
  sheet,
  picture,
}: {
  film: React.Ref<HTMLSpanElement>;
  sheet: React.Ref<HTMLSpanElement>;
  picture?: string;
}) {
  return (
    <span
      ref={film}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 mix-blend-soft-light will-change-[opacity]"
      style={picture ? { maskImage: `url("${picture}")`, maskSize: "100% 100%" } : undefined}
    >
      <span
        ref={sheet}
        className="absolute -inset-[45%] will-change-transform"
        style={{
          background:
            "repeating-linear-gradient(112deg,#f6b9c6 0,#f8dca4 9%,#e6efab 17%,#a9e0c4 26%,#a4cdee 35%,#c4b5ef 43%,#f6b9c6 50%)",
        }}
      />
    </span>
  );
}
/** How the film lies when the card is turned to x and y, both from -1 to 1. */
export function drawFoil(
  film: HTMLElement | null,
  sheet: HTMLElement | null,
  x: number,
  y: number,
) {
  if (!film || !sheet) return;
  film.style.opacity = (Math.min(1, Math.hypot(x, y)) * 0.42).toFixed(3);
  sheet.style.transform = `translate3d(${(x * 24).toFixed(2)}%,${(y * 18).toFixed(2)}%,0)`;
}

/**
 * A card with weight: it gives way under the mouse or a finger, has an edge, and what stands in a `TiltLayer` moves as far
 * as it is deep. `foil` prints a quiet film of colour on it that only shows while the card is turned.
 */
export function TiltCard({
  max = 11,
  scale,
  lean,
  disabled,
  onTilt,
  foil = false,
  radius = "18px",
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> &
  TiltOptions & {
    /** `true` for the whole card, or the address of a picture whose dark parts are printed in foil. */
    foil?: boolean | string;
    /** Corners of the card. */
    radius?: string;
  }) {
  const [layers] = React.useState(() => new Set<Layer>());
  const edge = React.useRef<HTMLSpanElement>(null);
  const shadow = React.useRef<HTMLSpanElement>(null);
  const film = React.useRef<HTMLSpanElement>(null);
  const sheet = React.useRef<HTMLSpanElement>(null);
  const { ref, area } = useTilt<HTMLDivElement>({
    max,
    scale,
    lean,
    disabled,
    onTilt: (x, y, lift) => {
      const turn = Math.sin((max * Math.PI) / 180);
      for (const { el, depth } of layers) {
        const by = depth * turn;
        el.style.transform = `translate3d(${(x * by).toFixed(2)}px,${(y * by).toFixed(2)}px,0) scale(${(1 + (Math.max(0, depth) / 1400) * lift).toFixed(4)})`;
      }
      // The edge shows on the side that comes up; the shadow goes the other way and further off.
      if (edge.current)
        edge.current.style.transform = `translate3d(${(x * 3.2).toFixed(2)}px,${(y * 3.2 + 1.5).toFixed(2)}px,0)`;
      if (shadow.current) {
        shadow.current.style.transform = `translate3d(${(-x * 11).toFixed(2)}px,${(6 - y * 9 + lift * 8).toFixed(2)}px,0) scale(${(0.96 + lift * 0.02).toFixed(3)})`;
        shadow.current.style.opacity = (0.5 + lift * 0.5).toFixed(3);
      }
      drawFoil(film.current, sheet.current, x, y);
      onTilt?.(x, y, lift);
    },
  });
  return (
    <div
      ref={area}
      data-slot="tilt-card"
      className={cn(
        "group/tilt relative touch-pan-y select-none",
        props.tabIndex !== undefined && focus,
        className,
      )}
      style={{ borderRadius: radius, ...style }}
      {...props}
    >
      <span
        ref={shadow}
        aria-hidden
        className="pointer-events-none absolute inset-[3%] opacity-50"
        style={{
          borderRadius: radius,
          boxShadow: "0 10px 26px 4px rgb(24 16 30/0.3)",
          transform: "translate3d(0,6px,0) scale(0.96)",
        }}
      />
      <div
        ref={ref}
        className="relative size-full will-change-transform"
        style={{ borderRadius: radius }}
      >
        <span
          ref={edge}
          aria-hidden
          className="absolute inset-0 bg-[color-mix(in_oklab,var(--card)_62%,#3a2c22)]"
          style={{ borderRadius: radius, transform: "translate3d(0,1.5px,0)" }}
        />
        <div
          className="relative size-full overflow-hidden bg-card text-card-foreground"
          style={{ borderRadius: radius }}
        >
          <Layers value={layers}>{children}</Layers>
          {foil && (
            <Foil film={film} sheet={sheet} picture={typeof foil === "string" ? foil : undefined} />
          )}
        </div>
      </div>
    </div>
  );
}
/** Something that stands before the card (`depth` above 0) or behind it (below 0), in pixels. */
export function TiltLayer({
  depth = 40,
  className,
  ...props
}: React.ComponentProps<"div"> & { depth?: number }) {
  const layers = React.use(Layers);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !layers) return;
    const one = { el, depth };
    layers.add(one);
    return () => {
      layers.delete(one);
    };
  }, [layers, depth]);
  return (
    <div
      ref={ref}
      data-slot="tilt-layer"
      className={cn("will-change-transform", className)}
      {...props}
    />
  );
}
