"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { byKey, useValue } from "@/registry/paradise/lib/drag";
import {
  ground,
  hand,
  housing,
  paint,
  plate,
  ring,
  slot,
  TONE,
  type Tone,
} from "@/registry/paradise/lib/paint";
import { calm, useSpring } from "@/registry/paradise/lib/spring";

export type StampOption<Value extends string> = {
  value: Value;
  /** On the stamp: "Approve". */
  label: string;
  /** What it leaves on the paper: "APPROVED". */
  mark: string;
  tone?: Tone;
};
/** Ink on paper: always a little darker than the paint, and lighter on a dark page. */
const INK: Partial<Record<Tone, string>> = {
  red: "text-[#b3141c] dark:text-[#ff8a85]",
  teal: "text-[#1b625f] dark:text-[#6ccbc2]",
  navy: "text-[#22426f] dark:text-[#9bbeec]",
};
const CARRY = { stiffness: 340, damping: 30 };
const HIT = { stiffness: 1500, damping: 56 };
const RISE = { stiffness: 420, damping: 26 };

/** One stamp on its rest: it flies to the paper, comes down, and goes back. Taken again on the way it turns round. */
function Stamp<Value extends string>({
  option,
  chosen,
  tab,
  disabled,
  target,
  onPick,
  onHit,
  onKeyDown,
}: {
  option: StampOption<Value>;
  chosen: boolean;
  tab: boolean;
  disabled: boolean;
  target: React.RefObject<HTMLElement | null>;
  onPick: () => boolean;
  onHit: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}) {
  const rest = React.useRef<HTMLButtonElement>(null);
  const body = React.useRef<HTMLSpanElement>(null);
  const shadow = React.useRef<HTMLSpanElement>(null);
  const way = React.useRef({ x: 0, y: 0, go: 0, up: 0, phase: "rest" as "rest" | "going" | "hit" });
  const wait = React.useRef(0);
  const play = useFeel();
  const draw = () => {
    const { x, y, go, up } = way.current;
    if (body.current)
      body.current.style.transform = `translate3d(${(x * go).toFixed(2)}px, ${(y * go - up * 26).toFixed(2)}px, 0) rotate(${(-6 * go).toFixed(2)}deg)`;
    if (shadow.current) {
      shadow.current.style.transform = `translate3d(${(x * go + up * 6).toFixed(2)}px, ${(y * go + up * 5).toFixed(2)}px, 0) scale(${(1 - up * 0.1).toFixed(3)})`;
      shadow.current.style.opacity = (1 - up * 0.45).toFixed(3);
    }
  };
  const height = useSpring(0, RISE, (at) => {
    way.current.up = at;
    draw();
    if (way.current.phase === "hit" && at < 0.03) {
      way.current.phase = "rest";
      onHit();
      wait.current = window.setTimeout(() => {
        height.to(0.8, { set: RISE });
        carry.to(0, { set: CARRY });
      }, 120);
    }
  });
  const carry = useSpring(0, CARRY, (at) => {
    way.current.go = at;
    draw();
    if (way.current.phase === "going" && at > 0.97) {
      way.current.phase = "hit";
      height.to(0, { set: HIT });
    } else if (way.current.phase === "rest" && at < 0.03 && height.target > 0 && carry.target === 0)
      height.to(0, { set: RISE });
  });
  React.useEffect(() => () => clearTimeout(wait.current), []);
  const pick = () => {
    if (!onPick()) return;
    if (calm()) return onHit();
    clearTimeout(wait.current);
    const [a, b] = [rest.current?.getBoundingClientRect(), target.current?.getBoundingClientRect()];
    if (!a || !b) return onHit();
    Object.assign(way.current, {
      x: b.left + b.width / 2 - a.left - a.width / 2,
      y: b.top + b.height / 2 - a.top - a.height + 18,
      phase: "going",
    });
    height.to(1, { set: RISE });
    carry.to(1, { set: CARRY });
  };
  return (
    <button
      ref={rest}
      type="button"
      role="radio"
      aria-checked={chosen}
      tabIndex={tab ? 0 : -1}
      disabled={disabled}
      onClick={pick}
      onPointerDown={(e) => {
        if (e.button !== 0 || way.current.phase !== "rest" || carry.target) return;
        height.to(0.3, { set: RISE });
        play("up", { at: 0.3, loud: 0.8 });
      }}
      onPointerLeave={() =>
        way.current.phase === "rest" && !carry.target && height.to(0, { set: RISE })
      }
      onKeyDown={onKeyDown}
      className={cn(
        TONE[option.tone ?? "navy"],
        paint,
        ring,
        hand,
        "group/stamp relative z-1 flex h-[104px] w-24 cursor-pointer flex-col items-center justify-end rounded-[10px] disabled:cursor-not-allowed disabled:opacity-50",
      )}
    >
      {/* The dent it rests in */}
      <span
        aria-hidden
        className={cn(slot, "absolute inset-x-1 bottom-[25px] h-3 rounded-[4px]")}
      />
      <span
        ref={shadow}
        aria-hidden
        className={cn(
          "absolute inset-x-3 bottom-[30px] h-3 rounded-[6px] bg-black/22 dark:bg-black/45",
          ground,
        )}
      />
      <span
        ref={body}
        aria-hidden
        className="absolute inset-x-0 bottom-[30px] flex flex-col items-center will-change-transform"
      >
        <span className="z-1 h-[30px] w-[42px] rounded-[45%_45%_38%_38%/55%_55%_45%_45%] bg-(--cap) shadow-[inset_0_-7px_0_-1px_var(--dim),inset_0_1px_0_var(--rim)]" />
        <span className="-mt-[5px] h-[13px] w-[18px] bg-(--wall)" />
        <span className="flex h-[21px] w-[82px] items-center justify-center rounded-t-[5px] bg-(--cap) shadow-[inset_0_1px_0_var(--rim)]" />
        <span className="h-[7px] w-[82px] bg-(--wall)" />
        <span className="h-[4px] w-[76px] rounded-b-[2px] bg-[#2b2927]" />
      </span>
      <span className="text-[13px] leading-5 font-bold text-foreground">{option.label}</span>
    </button>
  );
}

/**
 * Yes or no as it is done at a desk: two stamps on their rest and a field on the paper. The stamp comes down on the field and
 * leaves its mark, with who and when. The other one replaces it.
 */
export function StampPad<Value extends string>({
  label,
  options,
  value: given,
  defaultValue = null,
  onValueChange,
  by,
  on,
  empty = "Not decided yet",
  disabled = false,
  className,
}: {
  label: string;
  options: readonly StampOption<Value>[];
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | null) => void;
  /** Who stamps, under the mark. */
  by?: string;
  /** The day, under the mark. */
  on?: string;
  empty?: string;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  const [value, set] = useValue<Value | null>(given, defaultValue, onValueChange);
  // The mark is there when the stamp has come down, not when it was picked.
  const [seen, setSeen] = React.useState<Value | null>(value);
  const [flying, setFlying] = React.useState(false);
  const field = React.useRef<HTMLDivElement>(null);
  const paper = React.useRef<HTMLDivElement>(null);
  const play = useFeel();
  const jolt = useSpring(0, { stiffness: 900, damping: 22 }, (at) => {
    if (paper.current)
      paper.current.style.transform = `translate3d(0, ${(at * 3).toFixed(2)}px, 0) rotate(${(at * -0.25).toFixed(3)}deg)`;
  });
  React.useEffect(() => {
    if (!flying) setSeen(value);
  }, [value, flying]);
  const shown = options.find((o) => o.value === seen);
  const row = React.useRef<HTMLDivElement>(null);
  const at = options.findIndex((o) => o.value === value);
  return (
    <div
      data-slot="stamp-pad"
      data-feel=""
      className={cn(
        housing,
        plate,
        "inline-flex flex-col gap-3 rounded-[max(4px,min(var(--r-control)*1.2,14px))] p-4",
        className,
      )}
    >
      <div
        ref={paper}
        className="rounded-[3px] bg-card px-4 pt-3 pb-4 text-card-foreground shadow-[0_1px_3px_rgb(0_0_0/0.22)]"
      >
        <div className="flex items-baseline justify-between gap-3">
          <span id={id} className="text-sm font-bold">
            {label}
          </span>
        </div>
        <div
          ref={field}
          className="relative mt-2.5 flex h-[86px] items-center justify-center rounded-[3px] border-[1.5px] border-dashed border-input"
        >
          <span
            aria-hidden
            className={cn(
              "text-xs font-medium text-muted-foreground transition-opacity duration-(--m-fast)",
              shown && "opacity-0",
            )}
          >
            {empty}
          </span>
          {shown && (
            <Mark
              key={shown.value}
              option={shown}
              foot={[by, on].filter(Boolean).join(", ")}
              id={id}
            />
          )}
        </div>
      </div>
      <div ref={row} role="radiogroup" aria-labelledby={id} className="flex justify-center gap-4">
        {options.map((o, i) => (
          <Stamp
            key={o.value}
            option={o}
            chosen={o.value === value}
            tab={at < 0 ? i === 0 : i === at}
            disabled={disabled}
            target={field}
            onPick={() => {
              if (!set(o.value)) return false;
              setFlying(true);
              return true;
            }}
            onHit={() => {
              setSeen(o.value);
              setFlying(false);
              play("stamp");
              jolt.to(0, { kick: 46 });
            }}
            onKeyDown={(e) => {
              const to = byKey(
                e.key
                  .replace("Down", "Right")
                  .replace("Up", "Left")
                  .replace("PageRight", "")
                  .replace("PageLeft", ""),
                i,
                { min: 0, max: options.length - 1, step: 1 },
              );
              if (to === undefined) return;
              // The arrows only go from stamp to stamp. A decision is made with Space or Enter.
              e.preventDefault();
              row.current?.querySelectorAll<HTMLElement>("[role=radio]")[to]?.focus();
            }}
          />
        ))}
      </div>
      <span role="status" className="sr-only">
        {shown && value === seen ? `${label}: ${shown.mark}` : ""}
      </span>
    </div>
  );
}
/** Ink is never even: a mask of noise takes some of it away. Its filter is drawn once and never moves. */
function Mark<Value extends string>({
  option,
  foot,
  id,
}: {
  option: StampOption<Value>;
  foot: string;
  id: string;
}) {
  const word = option.mark.toUpperCase();
  const size = Math.min(23, 190 / Math.max(6, word.length));
  return (
    <svg
      aria-hidden
      viewBox="0 0 190 74"
      className={cn(
        "absolute h-[74px] w-[190px] -rotate-6",
        INK[option.tone ?? "navy"] ?? "text-foreground",
      )}
    >
      <defs>
        <filter id={`${id}-n`} x="0" y="0" width="1" height="1">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.55 0.4"
            numOctaves={2}
            seed={word.length}
          />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 -7 0 0 4.6" />
        </filter>
        <mask id={`${id}-m`}>
          <rect width="190" height="74" filter={`url(#${id}-n)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-m)`}>
        <rect
          x={3}
          y={3}
          width={184}
          height={68}
          rx={7}
          fill="none"
          stroke="currentColor"
          strokeWidth={3.6}
        />
        <rect
          x={8.5}
          y={8.5}
          width={173}
          height={57}
          rx={3.5}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.2}
        />
        <text
          x={95}
          y={foot ? 40 : 46}
          textAnchor="middle"
          fill="currentColor"
          style={{ fontSize: size, letterSpacing: "0.06em" }}
          className="font-extrabold"
        >
          {word}
        </text>
        {foot && (
          <text
            x={95}
            y={56}
            textAnchor="middle"
            fill="currentColor"
            style={{ fontSize: 10.5 }}
            className="font-bold"
          >
            {foot}
          </text>
        )}
      </g>
    </svg>
  );
}
