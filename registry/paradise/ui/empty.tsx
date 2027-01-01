import { cn } from "cn";
import type * as React from "react";

const FACE = "var(--card)";
const SHADE = "var(--muted)";
const MARK = "var(--primary)";
const GONE = { fill: "none", strokeDasharray: "4 5", opacity: 0.75 } as const;

const Ground = ({ y, from, to }: { y: number; from: number; to: number }) => (
  <path d={`M${from} ${y}H${to}`} fill="none" />
);
/** The front of a crate of 76 by 50, from its upper left corner. */
const Boards = () => (
  <>
    <path d="M0 0h76v50H0z" fill={FACE} />
    <path d="M10 17h56M10 33h56" fill="none" />
    <path d="M0 0h10v50H0zM66 0h10v50H66z" fill={SHADE} />
    <path d="M5 8v.01M5 25v.01M5 42v.01M71 8v.01M71 25v.01M71 42v.01" strokeWidth={3} />
  </>
);
/** A pipe seen on its end. */
const End = ({ x, y }: { x: number; y: number }) => (
  <g fill={SHADE}>
    <circle cx={x} cy={y} r={16} />
    <circle cx={x} cy={y} r={11} fill={FACE} />
  </g>
);
/** A pipe with its flange, ending at the right. */
const Half = () => (
  <>
    <path d="M4 44h40v32H4z" fill={FACE} />
    <path d="M44 44l10-6v44l-10-6z" fill={SHADE} />
    <path d="M54 28h10v64H54z" fill={FACE} />
    <path d="M18 44v32" fill="none" />
    <path d="M12 104c0-14 28-14 28 0z" fill={SHADE} transform="matrix(1 0 0 -1 0 180)" />
    <path d="M26 86.5v17.5M16 104h20" fill="none" />
  </>
);
/** A hand wheel on its stem. The foot is at 0 0. */
const Wheel = () => (
  <>
    <path d="M-5-46h10v26H-5z" fill={FACE} />
    <path d="M-12-22h24l5 13h-34z" fill={SHADE} />
    <path d="M-21-9h42v9h-42z" fill={FACE} />
    <path d="M-30-56h60a5 5 0 0 1 0 10h-60a5 5 0 0 1 0-10z" fill={MARK} />
    <path d="M-5-62H5v6H-5z" fill={SHADE} />
  </>
);
/** A flange face to face with another, across a pipe of 36 that runs from left to right. */
const Pair = () => (
  <>
    <path d="M-9-27h9v54h-9zM0-27h9v54H0z" fill={FACE} />
    <path d="M-13-21h4v8h-4zM9-21h4v8H9zM-13 13h4v8h-4zM9 13h4v8H9z" fill={SHADE} />
  </>
);
const RUN = "M58 236V104a40 40 0 0 1 40-40h124a40 40 0 0 1 40 40v132";
const DRAWINGS = {
  /** An open crate with nothing in it. */
  crate: {
    box: "0 0 160 120",
    art: (
      <>
        <Ground y={112} from={10} to={150} />
        <circle cx={92} cy={22} r={13} {...GONE} />
        <circle cx={92} cy={22} r={7} {...GONE} />
        <path d="M44 62l14-15h76l-14 15z" fill={SHADE} />
        <path d="M120 62l14-15v50l-14 15z" fill={SHADE} />
        <path d="M58 47v15" fill="none" />
        <g transform="translate(44 62)">
          <Boards />
        </g>
        <path d="M14 112L34 60l7 3-20 49z" fill={FACE} />
        <path d="M70 82h24v10H70z" fill={MARK} />
      </>
    ),
  },
  /** A rack with room for the pipe that was looked for. */
  rack: {
    box: "0 0 160 120",
    art: (
      <>
        <Ground y={112} from={10} to={150} />
        <path d="M22 112V74h8v38zM130 112V74h8v38z" fill={FACE} />
        <path d="M26 104h108v8H26z" fill={SHADE} />
        <End x={48} y={88} />
        <End x={80} y={88} />
        <End x={112} y={88} />
        <End x={64} y={60.3} />
        <circle cx={96} cy={60.3} r={16} {...GONE} />
        <circle cx={80} cy={32.6} r={16} {...GONE} />
        <path d="M70 105h20v6H70z" fill={MARK} />
      </>
    ),
  },
  /** Two pipes that are not joined yet. */
  joint: {
    box: "0 0 160 120",
    art: (
      <>
        <Ground y={104} from={10} to={150} />
        <Half />
        <g transform="matrix(-1 0 0 1 160 0)">
          <Half />
        </g>
        <path d="M68 36h24M68 84h24" {...GONE} />
        <path d="M77.5 40h5v40h-5z" fill={MARK} />
      </>
    ),
  },
  /** A crate that is closed, strapped and ready. */
  packed: {
    box: "0 0 160 120",
    art: (
      <>
        <Ground y={112} from={10} to={150} />
        <path d="M120 58l14-15v50l-14 15z" fill={SHADE} />
        <path d="M34 50l16-15h94l-16 15z" fill={FACE} />
        <path d="M128 50l16-15v8l-16 15zM34 50h94v8H34z" fill={SHADE} />
        <g transform="translate(44 58)">
          <Boards />
        </g>
        <path d="M46 108h12v4H46zM106 108h12v4h-12z" fill={FACE} />
        <path d="M66 35l-16 15v8M130 35l-16 15v8" fill="none" />
        <circle cx={82} cy={82} r={17} fill={MARK} />
        <path
          d="M74 82.5l6 6 11-12"
          fill="none"
          stroke="var(--primary-foreground)"
          strokeWidth={3.5}
        />
      </>
    ),
  },
  /** A hand wheel, to stand on a pipe. */
  wheel: {
    box: "-40 -66 80 67",
    art: <Wheel />,
  },
  /** A whole line with a valve and a gauge, for a page with room. */
  line: {
    box: "0 0 320 256",
    art: (
      <>
        <Ground y={248} from={8} to={312} />
        <path d={RUN} fill="none" strokeLinecap="butt" strokeWidth={36} />
        <path d={RUN} fill="none" stroke={FACE} strokeLinecap="butt" strokeWidth={32} />
        <path d="M40 104h36M98 46v36M222 46v36M244 104h36" fill="none" />
        <path d="M31 236h54v12H31zM235 236h54v12h-54z" fill={SHADE} />
        <g transform="translate(58 168) rotate(90)">
          <Pair />
        </g>
        <path
          d="M134 42c8 0 10-8 18-8h16c8 0 10 8 18 8v44c-8 0-10 10-26 10s-18-10-26-10z"
          fill={SHADE}
        />
        <g transform="translate(130 64)">
          <Pair />
        </g>
        <g transform="translate(190 64)">
          <Pair />
        </g>
        <g transform="translate(160 54) scale(.9)">
          <Wheel />
        </g>
        <circle cx={262} cy={152} r={23} fill={FACE} />
        <circle cx={262} cy={152} r={16} fill={SHADE} />
        <path d="M262 152l8-9" fill="none" stroke={MARK} strokeWidth={3.5} />
        <path d="M262 152v.01" strokeWidth={6} />
        <g transform="translate(108 198)">
          <Boards />
        </g>
        <path d="M134 218h24v10h-24z" fill={MARK} />
        <End x={204} y={231} />
        <End x={146} y={181} />
      </>
    ),
  },
} satisfies Record<string, { box: string; art: React.ReactNode }>;
export type DrawingName = keyof typeof DRAWINGS;

/** A line drawing from the yard in the colours of the theme. The size comes from its height: `className="h-36"`. */
export function Drawing({
  of = "crate",
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & { of?: DrawingName }) {
  const { box, art } = DRAWINGS[of];
  return (
    <svg
      data-slot="drawing"
      viewBox={box}
      aria-hidden
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-30 w-auto max-w-full shrink-0 text-muted-foreground", className)}
      {...props}
    >
      {art}
    </svg>
  );
}

/** Nothing here yet: who, why, and the one thing to do about it. `picture` takes a picture of your own, or null for none. */
export function Empty({
  className,
  picture = <Drawing />,
  title,
  children,
  action,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  picture?: React.ReactNode;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex flex-col items-center gap-1 px-6 py-10 text-center text-(length:--fs-control)",
        className,
      )}
      {...props}
    >
      {picture && <div className="mb-3">{picture}</div>}
      <p className="text-base font-heading font-(weight:--w-title) tracking-(--track-title)">
        {title}
      </p>
      {children && (
        <p className="max-w-[44ch] leading-relaxed text-pretty text-muted-foreground">{children}</p>
      )}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
