"use client";
import { cn } from "cn";
import * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
import { calm } from "@/registry/paradise/lib/spring";
import { Springs } from "@/registry/paradise/lib/springs";

export type DockItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** With an address it is a link. */
  href?: string;
  onClick?: () => void;
  /** Where one is now. */
  current?: boolean;
};
/** How large each of `n` icons is when the hand is at `x`, counted in icons from the left edge of the first one. */
export function grow(n: number, x: number | null, most: number, reach = 2.2): number[] {
  return Array.from({ length: n }, (_, i) => {
    if (x === null) return 1;
    const far = Math.abs(x - (i + 0.5)) / reach;
    return far >= 1 ? 1 : 1 + (most - 1) * ((Math.cos(far * Math.PI) + 1) / 2);
  });
}
/**
 * How far each icon moves aside for the others, in icons: they grow from the middle of the bar outwards, and the point under the
 * hand stays where it is.
 */
export function aside(sizes: readonly number[], x: number | null): number[] {
  const places: number[] = [];
  let run = 0;
  for (const s of sizes) {
    places.push(run + s / 2);
    run += s;
  }
  let shift = (sizes.length - run) / 2;
  if (x !== null) {
    const i = Math.max(0, Math.min(sizes.length - 1, Math.floor(x)));
    const part = Math.max(0, Math.min(1, x - i));
    const s = sizes[i] ?? 1;
    shift = x - ((places[i] ?? 0) + (part - 0.5) * s);
  }
  return places.map((p, i) => p + shift - (i + 0.5));
}
const FOLLOW = { stiffness: 420, damping: 32 };

/** Room left and right of the icons, and how far the round ends reach before the middle begins. */
const PAD = 8;
const CAP = 18;
/**
 * A bar of icons that grow under the pointer and make room for each other. The one that has the keyboard grows as well. Arrow
 * keys go along it. On a phone, and with reduced motion, it is a plain bar with its words under the icons.
 */
export function Dock({
  label,
  items,
  size = 46,
  most = 1.55,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<"nav">, "children"> & {
  label: string;
  items: readonly DockItem[];
  /** Of an icon at rest, in pixels. */
  size?: number;
  /** How many times larger the one under the pointer is. */
  most?: number;
}) {
  const list = React.useRef<HTMLUListElement>(null);
  const ends = React.useRef<Record<"left" | "right" | "middle", HTMLSpanElement | null>>({
    left: null,
    right: null,
    middle: null,
  });
  const n = items.length;
  const gap = PAD;
  const one = size + gap;
  const wide = n * one;
  // `x` is where the hand is, `up` how much it is there: both go softly, so the bar swells and sinks and never jumps.
  const [m] = React.useState(
    () =>
      new Springs({ at: n / 2, up: 0 }, FOLLOW, ({ at, up }) => {
        const e = list.current;
        if (!e) return;
        const { most: top, one: step, wide: all } = now.current;
        const grown = grow(e.children.length, at, top).map((s) => 1 + (s - 1) * up);
        // Gaps grow with their icon.
        const moved = aside(grown, at).map((v) => v * up);
        Array.from(e.children).forEach((li, i) => {
          const icon = li.firstElementChild as HTMLElement;
          icon.style.transform = `translate3d(${((moved[i] ?? 0) * step).toFixed(2)}px,0,0) scale(${(grown[i] ?? 1).toFixed(4)})`;
        });
        const last = grown.length - 1;
        const from = ((moved[0] ?? 0) - ((grown[0] ?? 1) - 1) / 2) * step;
        const to = ((moved[last] ?? 0) + ((grown[last] ?? 1) - 1) / 2) * step;
        const { left, right, middle } = ends.current;
        if (left) left.style.transform = `translate3d(${from.toFixed(2)}px,0,0)`;
        if (right) right.style.transform = `translate3d(${to.toFixed(2)}px,0,0)`;
        if (middle)
          middle.style.transform = `translate3d(${from.toFixed(2)}px,0,0) scaleX(${(1 + (to - from) / (all + 2 * PAD - 2 * CAP)).toFixed(5)})`;
      }),
  );
  const now = React.useRef({ most, one, wide });
  React.useLayoutEffect(() => {
    now.current = { most, one, wide };
    m.draw();
  });
  React.useEffect(() => () => m.stop(), [m]);
  const plain = () => calm() || matchMedia("(pointer: coarse)").matches;
  const point = (x: number | null) => {
    if (x === null) return m.to({ up: 0 }, { set: { stiffness: 260, damping: 26 } });
    if (plain()) return;
    // The first touch is where the hand is, and only the height has to come.
    if (m.at.up < 0.02) m.at.at = x;
    m.to({ at: x, up: 1 }, { set: FOLLOW });
  };
  const over = (e: React.PointerEvent) => {
    const r = list.current?.getBoundingClientRect();
    if (r && e.pointerType === "mouse")
      point(Math.max(0, Math.min(n, (e.clientX - r.left) / (r.width / n))));
  };
  const bar =
    "absolute inset-y-0 border-[length:max(1px,var(--bw-pop))] border-solid border-edge bg-popover";
  const round = "min(var(--r-box),20px)";
  return (
    <nav
      data-slot="dock"
      aria-label={label}
      className={cn("relative isolate inline-flex max-w-full select-none", className)}
      style={{ padding: `6px ${gap}px`, ...style }}
      onPointerMove={over}
      onPointerLeave={() => point(null)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && point(null)}
      {...props}
    >
      {/* The bar is drawn in three parts, so that it gets wider without its corners being pulled out of shape. */}
      <span
        aria-hidden
        ref={(e) => {
          ends.current.left = e;
        }}
        className={cn(bar, "left-0 w-[22px] border-r-0 pointer-coarse:hidden")}
        style={{ borderRadius: `${round} 0 0 ${round}` }}
      />
      <span
        aria-hidden
        ref={(e) => {
          ends.current.middle = e;
        }}
        // Rounded by a hair: on half a pixel the browser draws a dark line under a box with square corners that moves.
        className={cn(
          bar,
          "rounded-[1px] right-[18px] left-[18px] origin-left border-x-0 pointer-coarse:hidden",
        )}
      />
      <span
        aria-hidden
        ref={(e) => {
          ends.current.right = e;
        }}
        className={cn(bar, "right-0 w-[22px] border-l-0 pointer-coarse:hidden")}
        style={{ borderRadius: `0 ${round} ${round} 0` }}
      />
      <span
        aria-hidden
        className={cn(bar, "inset-x-0 hidden pointer-coarse:block")}
        style={{ borderRadius: round }}
      />
      <ul
        ref={list}
        className="relative flex max-w-full list-none pointer-coarse:w-full"
        onKeyDown={(e) => {
          const all = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-dock-item]"));
          const i = all.indexOf(document.activeElement as HTMLElement);
          const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
          if (to === undefined || i < 0) return;
          e.preventDefault();
          all[(to + n) % n]?.focus();
        }}
      >
        {items.map((it, i) => {
          const same = {
            "data-dock-item": "",
            "aria-current": it.current ? ("page" as const) : undefined,
            onFocus: (e: React.FocusEvent) =>
              e.currentTarget.matches(":focus-visible") && point(i + 0.5),
            className: cn(
              "group/dock relative flex origin-bottom cursor-pointer flex-col items-center justify-center rounded-[min(var(--r-control),12px)] bg-muted text-foreground will-change-transform [&_svg]:size-[52%] pointer-coarse:bg-transparent pointer-coarse:[&_svg]:size-6",
              it.current && "bg-primary text-primary-foreground pointer-coarse:text-primary",
              focus,
            ),
            style: { width: size, height: size },
            children: (
              <>
                {it.icon}
                <span className="pointer-events-none absolute bottom-[calc(100%+7px)] scale-[calc(1/var(--most))] rounded-(--r-tag) bg-foreground px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-background opacity-0 transition-opacity duration-(--m-fast) group-hover/dock:opacity-100 group-focus-visible/dock:opacity-100 pointer-coarse:static pointer-coarse:max-w-full pointer-coarse:scale-100 pointer-coarse:truncate pointer-coarse:bg-transparent pointer-coarse:p-0 pointer-coarse:text-[11px] pointer-coarse:text-current pointer-coarse:opacity-100">
                  {it.label}
                </span>
              </>
            ),
          };
          return (
            <li
              key={it.id}
              className="flex min-w-0 justify-center pointer-coarse:flex-1"
              style={{ width: one, ["--most" as string]: most }}
            >
              {it.href ? (
                <a href={it.href} onClick={it.onClick} {...same} />
              ) : (
                <button type="button" onClick={it.onClick} {...same} />
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
