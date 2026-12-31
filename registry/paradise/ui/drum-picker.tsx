"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { byKey, useDrag, useValue } from "@/registry/paradise/lib/drag";
import { hand, housing, plate, ring } from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";

export type DrumColumn = {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  /** Wider for words. */
  wide?: boolean;
};
const ROLL = { stiffness: 210, damping: 24 };
const HELD = { stiffness: 1600, damping: 70 };
/** Height of a line where it is nearest, and how far apart two lines are on the drum, in degrees. */
const LINE = 38;
const APART = 27;
const R = LINE / ((APART * Math.PI) / 180);

function Drum({
  column,
  value,
  onPick,
  disabled,
}: {
  column: DrumColumn;
  value: string;
  onPick: (value: string) => boolean;
  disabled: boolean;
}) {
  const { options, label, wide } = column;
  const last = options.length - 1;
  const at = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const strip = React.useRef<HTMLDivElement>(null);
  const passed = React.useRef(at);
  const play = useFeel();
  const spin = useSpring(at, ROLL, (x) => {
    const lines = strip.current?.children;
    if (!lines) return;
    for (let i = 0; i < lines.length; i++) {
      const s = (lines[i] as HTMLElement).style;
      const deg = (i - x) * APART;
      if (Math.abs(deg) > 84) {
        if (s.visibility !== "hidden") s.visibility = "hidden";
        continue;
      }
      const a = (deg * Math.PI) / 180;
      s.visibility = "visible";
      s.transform = `translate3d(0, ${(Math.sin(a) * R).toFixed(2)}px, 0) scale(${(0.86 + Math.cos(a) * 0.14).toFixed(4)}, ${Math.cos(a).toFixed(4)})`;
      s.opacity = (0.18 + 0.82 * Math.max(0, Math.cos(a)) ** 2.4).toFixed(3);
    }
    const n = Math.round(x);
    if (n !== passed.current) {
      passed.current = n;
      if (n >= 0 && n <= last)
        play("notch", { at: last ? 0.25 + (n / last) * 0.5 : 0.5, loud: 0.8 });
    }
  });
  const held = React.useRef(false);
  React.useEffect(() => {
    if (!held.current) spin.to(at, { set: ROLL });
  }, [at, spin]);
  const go = (i: number, set = ROLL) => {
    const n = Math.max(0, Math.min(last, Math.round(i)));
    const o = options[n];
    if (o) onPick(o.value);
    spin.to(n, { set });
  };
  const from = React.useRef(0);
  const drag = useDrag({
    disabled,
    start: () => {
      held.current = true;
      from.current = spin.at;
      // A finger on a running drum stops it.
      spin.to(spin.at, { now: true });
    },
    move: ({ dy }) => {
      const raw = from.current - dy / LINE;
      const over = raw < 0 ? raw : raw > last ? raw - last : 0;
      spin.to(raw - over * 0.68, { set: HELD });
    },
    end: ({ moved, vy, y }) => {
      held.current = false;
      if (moved) go(spin.target - (vy / LINE) * 0.17);
      // A tap on a line above or below brings it to the middle.
      else
        go(
          Math.round(spin.at) +
            (Math.abs(y) < LINE * 0.6 ? 0 : Math.sign(y) * (Math.abs(y) > LINE * 1.35 ? 2 : 1)),
        );
    },
  });
  const typed = React.useRef({ text: "", t: 0 });
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span aria-hidden className="text-xs font-bold text-foreground/80">
        {label}
      </span>
      <div
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at}
        aria-valuetext={options[at]?.label}
        aria-disabled={disabled || undefined}
        {...drag}
        onKeyDown={(e) => {
          if (disabled) return;
          const to = byKey(e.key, at, { min: 0, max: last, step: 1 });
          if (to !== undefined) {
            e.preventDefault();
            go(to);
          } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
            const t = typed.current;
            t.text = e.timeStamp - t.t < 900 ? t.text + e.key.toLowerCase() : e.key.toLowerCase();
            t.t = e.timeStamp;
            const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(t.text));
            if (hit >= 0) go(hit);
          }
        }}
        className={cn(
          ring,
          hand,
          "relative cursor-grab touch-none overflow-hidden rounded-[max(3px,min(var(--r-control)*0.8,9px))] bg-[#23211f] active:cursor-grabbing aria-disabled:cursor-not-allowed",
          wide ? "w-31" : "w-17",
        )}
        style={{ height: Math.round(R * 2 * Math.sin((66 * Math.PI) / 180)) }}
      >
        <div
          ref={strip}
          aria-hidden
          className="absolute inset-x-0 top-1/2"
          style={{ marginTop: -LINE / 2 }}
        >
          {options.map((o) => (
            <span
              key={o.value}
              className="absolute inset-x-0 flex items-center justify-center text-xl font-extrabold whitespace-nowrap text-[#f4efe6] tabular-nums"
              style={{ height: LINE }}
            >
              {o.label}
            </span>
          ))}
        </div>
        {/* The drum turns away from the light at the top and at the bottom. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(0_0_0/0.75),transparent_38%,transparent_64%,rgb(0_0_0/0.68))] shadow-[inset_0_3px_4px_rgb(0_0_0/0.6)]"
        />
      </div>
    </div>
  );
}

/**
 * Drums in a housing, for a time, a date or a size. Throw one and it runs out and stops on a line. Typing jumps to what
 * starts with those letters or digits.
 */
export function DrumPicker<Id extends string>({
  label,
  columns,
  value: given,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
}: {
  label: string;
  columns: readonly (DrumColumn & { id: Id })[];
  value?: Record<Id, string>;
  defaultValue: Record<Id, string>;
  onValueChange?: (value: Record<Id, string>) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [value, set, now] = useValue(given, defaultValue, onValueChange);
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="drum-picker"
      data-feel=""
      className={cn(
        housing,
        plate,
        "relative inline-flex justify-center gap-2 rounded-[max(4px,min(var(--r-control)*1.2,14px))] px-5 pt-3 pb-4",
        disabled && "opacity-50",
        className,
      )}
    >
      {columns.map((c) => (
        <Drum
          key={c.id}
          column={c}
          value={value[c.id]}
          disabled={disabled}
          onPick={(v) => v !== now.current[c.id] && set({ ...now.current, [c.id]: v })}
        />
      ))}
      {/* Two pointers on the housing say which line counts. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-1 bottom-4 flex items-center justify-between"
        style={{ height: Math.round(R * 2 * Math.sin((66 * Math.PI) / 180)) }}
      >
        <span className="border-y-[7px] border-l-[10px] border-y-transparent border-l-primary" />
        <span className="border-y-[7px] border-r-[10px] border-y-transparent border-r-primary" />
      </span>
    </div>
  );
}
