"use client";
import { cn } from "cn";
import * as React from "react";

type Paint = { base: string; shade: string; joint: string; jointShade: string; nut: string };
/** Painted pipes of the yard: one flat colour and one shade that leans to violet. No light on them, no outline. */
const PIPE = {
  steel: {
    base: "#9aa0a8",
    shade: "#807f93",
    joint: "#a9aeb6",
    jointShade: "#85849a",
    nut: "#6d6a86",
  },
  yellow: {
    base: "#efbf0a",
    shade: "#c5931a",
    joint: "#f6cd2f",
    jointShade: "#cb9b1e",
    nut: "#8f7030",
  },
  red: {
    base: "#d21a24",
    shade: "#a0153a",
    joint: "#de2a33",
    jointShade: "#a71a3f",
    nut: "#6f1540",
  },
  blue: {
    base: "#2f62b5",
    shade: "#264488",
    joint: "#3d70c2",
    jointShade: "#2b4c93",
    nut: "#243263",
  },
} satisfies Record<string, Paint>;
export type PipeTone = keyof typeof PIPE;

const R = 13;
/** Room round the pipe for the joints and the shadow. */
const PAD = 10;
const BEND = 44;
/** Where the joints of a side sit: one at each bend, and more between them when the side is long. */
export function joints(length: number, every = 420): number[] {
  const [a, b] = [PAD + R + BEND + 9, length - PAD - R - BEND - 9];
  if (b - a < 60) return b > a ? [(a + b) / 2] : [];
  const parts = Math.max(1, Math.round((b - a) / every));
  return Array.from({ length: parts + 1 }, (_, i) => a + ((b - a) * i) / parts);
}
/** Two flanges face to face with their bolts, on a pipe that runs from left to right. */
function Joint({ x, y, turn = 0, p }: { x: number; y: number; turn?: number; p: Paint }) {
  // The light comes from the upper left whichever way the pipe runs: on one that stands, "up" of the drawing is left.
  const flip = turn ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(1 ${flip})`}>
      {[-1, 1].map((s) => (
        <g key={s} fill={p.nut}>
          <rect x={s * 10.5 - 2.5} y={-17} width={5} height={7} rx={1.6} />
          <rect x={s * 10.5 - 2.5} y={10} width={5} height={7} rx={1.6} />
        </g>
      ))}
      {[-8.6, 1.1].map((left) => (
        <g key={left}>
          <rect x={left} y={-20} width={7.5} height={40} rx={2.6} fill={p.joint} />
          <path
            d={`M${left} 7h7.5v10.4a2.6 2.6 0 0 1 -2.6 2.6h-2.3a2.6 2.6 0 0 1 -2.6 -2.6z`}
            fill={p.jointShade}
          />
        </g>
      ))}
      <rect x={-1.1} y={-17} width={2.2} height={34} fill={p.nut} />
    </g>
  );
}
const round = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

/**
 * A panel in a frame of welded pipe. It is drawn from the size it has, so a wide one gets more joints and never a bolt that
 * is pulled out of shape. `title` hangs on the top pipe as an enamel sign, `perch` sits on it.
 */
export function PipeFrame({
  title,
  tone = "steel",
  sign = "navy",
  perch,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: string;
  tone?: PipeTone;
  sign?: "navy" | "red" | "teal";
  perch?: React.ReactNode;
}) {
  const box = React.useRef<HTMLElement>(null);
  const [[w, h], setSize] = React.useState([0, 0]);
  const id = React.useId();
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize([el.offsetWidth, el.offsetHeight]);
    read();
    const o = new ResizeObserver(read);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const p = PIPE[tone];
  const at = PAD + R;
  const run = w ? round(at, at, w - at * 2, h - at * 2, BEND) : "";
  const across = joints(w);
  const upright = joints(h, 340).slice(1, -1);
  const plate = {
    navy: "bg-[#22426f] shadow-[inset_0_-3px_0_#1a2f5a]",
    red: "bg-[#d2161d] shadow-[inset_0_-3px_0_#a51532]",
    teal: "bg-[#1f6f6c] shadow-[inset_0_-3px_0_#1c5260]",
  }[sign];
  return (
    <section
      ref={box}
      data-slot="pipe-frame"
      aria-labelledby={title ? id : undefined}
      className={cn("relative isolate min-w-0", perch && "mt-28 max-sm:mt-20", className)}
      {...props}
    >
      {perch && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-[12%] max-sm:right-[8%] bottom-[calc(100%-31px)] z-2"
        >
          {perch}
        </div>
      )}
      {w > 0 && (
        <svg
          aria-hidden
          width={w}
          height={h + 8}
          className="pointer-events-none absolute top-0 left-0 z-1 overflow-visible"
        >
          <defs>
            <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
              <path d={run} fill="none" stroke="#fff" strokeWidth={R * 2} />
            </mask>
            <clipPath id={`${id}c`}>
              <path d={run} />
            </clipPath>
          </defs>
          {/* On the ground behind it, and on the plate inside it. */}
          <path
            d={run}
            transform="translate(2 9)"
            fill="none"
            stroke="#2c1e52"
            strokeWidth={R * 2}
            opacity={0.2}
          />
          <path d={run} fill="none" stroke={p.base} strokeWidth={R * 2} />
          <g mask={`url(#${id}m)`} fill="none">
            <path d={run} transform="translate(9 9)" stroke={p.shade} strokeWidth={10} />
          </g>
          {across.map((x) => (
            <React.Fragment key={x}>
              <Joint x={x} y={at} p={p} />
              <Joint x={x} y={h - at} p={p} />
            </React.Fragment>
          ))}
          {upright.map((y) => (
            <React.Fragment key={y}>
              <Joint x={at} y={y} turn={90} p={p} />
              <Joint x={w - at} y={y} turn={90} p={p} />
            </React.Fragment>
          ))}
        </svg>
      )}
      <div
        aria-hidden
        className="absolute inset-[23px] -z-1 overflow-hidden rounded-[44px] bg-[#fbf6ec] dark:bg-[#262c38]"
      >
        {/* The shade of the pipe on the plate, from the same lamp. */}
        <span className="absolute -inset-[13px] rounded-[57px] border-26 border-[#2c1e52]/12 [translate:5px_9px] dark:border-black/30" />
      </div>
      {title && (
        <div
          className={cn(
            "absolute top-[1px] left-[calc(23px+44px+34px)] z-3 flex max-w-[calc(100%-13rem)] max-sm:left-15 max-sm:max-w-[calc(100%-7.5rem)]",
            perch && "max-sm:max-w-[calc(100%-9.6rem)]",
          )}
        >
          <span className="absolute inset-x-1 top-2 -bottom-[5px] rounded-[10px] bg-[#2c1e52]/25" />
          <h2
            id={id}
            className={cn(
              "relative flex h-11 min-w-0 items-center gap-3 rounded-[10px] px-3 font-extrabold text-white max-sm:px-2.5 max-sm:[&>svg]:hidden",
              plate,
            )}
          >
            <Screw />
            <span className="truncate pb-0.5 text-lg leading-none tracking-tight max-sm:text-base max-sm:leading-tight">
              {title}
            </span>
            <Screw />
          </h2>
        </div>
      )}
      <div className="relative px-[3.6rem] pt-[4.6rem] pb-[3.6rem] max-sm:px-[2.9rem]">
        {children}
      </div>
    </section>
  );
}
const Screw = () => (
  <svg aria-hidden viewBox="-6 -6 12 12" className="size-3 shrink-0">
    <circle r={5.6} cy={0.6} fill="#2c1e52" opacity={0.35} />
    <circle r={5} fill="#aeb2ba" />
    <path d="M-2.6 2.6L2.6 -2.6" stroke="#77748c" strokeWidth={1.8} strokeLinecap="round" />
  </svg>
);
