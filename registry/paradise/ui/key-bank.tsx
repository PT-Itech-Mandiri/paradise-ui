"use client";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useValue } from "@/registry/paradise/lib/drag";
import {
  cap,
  hand,
  housing,
  paint,
  ring,
  slot,
  TONE,
  type Tone,
} from "@/registry/paradise/lib/paint";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

export type KeyOption<Value extends string> = {
  value: Value;
  label: string;
  icon?: React.ReactNode;
  iconOnly?: boolean;
  disabled?: boolean;
};
/** How far in a key stays that is caught, of its whole depth. */
const CAUGHT = 0.64;

function Key({
  option,
  on,
  tone,
  disabled,
}: {
  option: KeyOption<string>;
  on: boolean;
  tone: Tone;
  disabled: boolean;
}) {
  const top = React.useRef<HTMLSpanElement>(null);
  const rest = on ? CAUGHT : 0;
  const held = React.useRef(false);
  const go = useSpring(rest, SPRINGS.pop, (at) => {
    if (top.current)
      top.current.style.transform = `translate3d(0, calc(var(--depth) * ${at.toFixed(4)}), 0)`;
  });
  React.useEffect(() => {
    if (!held.current) go.to(rest, { set: SPRINGS.pop });
  }, [rest, go]);
  const down = () => {
    if (disabled || option.disabled || held.current) return;
    held.current = true;
    go.to(1, { set: SPRINGS.press });
  };
  const up = () => {
    if (!held.current) return;
    held.current = false;
    go.to(rest, { set: SPRINGS.pop });
  };
  return (
    <Toggle
      value={option.value}
      disabled={option.disabled}
      aria-label={option.iconOnly ? option.label : undefined}
      title={option.iconOnly ? option.label : undefined}
      onPointerDown={(e) => e.button === 0 && down()}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && down()}
      onKeyUp={up}
      onBlur={up}
      className={cn(
        TONE.cream,
        paint,
        ring,
        hand,
        "relative z-0 flex-1 cursor-pointer overflow-hidden rounded-[max(3px,min(var(--r-control)*0.85,9px))] pb-(--depth) text-[13px] font-bold [--depth:7px] focus-visible:z-1 focus-visible:-outline-offset-1 data-disabled:cursor-not-allowed data-disabled:opacity-45",
      )}
    >
      {/* What goes under the edge of the tray is out of sight, so a caught key really stands lower. */}
      <span
        ref={top}
        className={cn(
          cap,
          "flex h-10 items-center justify-center gap-2 rounded-[inherit] px-3.5 whitespace-nowrap will-change-transform pointer-coarse:h-11 [&_svg]:size-4.5 [&_svg]:shrink-0",
        )}
      >
        {/* The lamp in the key */}
        <span
          aria-hidden
          className={cn(
            TONE[tone],
            paint,
            "absolute inset-x-[10px] top-[5px] flex h-[3px] justify-center",
          )}
        >
          <span className="absolute h-full w-4 rounded-full bg-black/22" />
          <span
            className={cn(
              "absolute h-full w-4 rounded-full bg-(--cap) transition-opacity duration-(--m-fast) motion-reduce:transition-none",
              !on && "opacity-0",
            )}
          />
        </span>
        {option.icon}
        {!option.iconOnly && (
          <span className={cn("pt-1 transition-opacity duration-(--m-fast)", !on && "opacity-85")}>
            {option.label}
          </span>
        )}
      </span>
    </Toggle>
  );
}

/**
 * Keys side by side in one slot. As a choice of one they are locked to each other, as on an old radio: the one that goes in
 * throws the other out. With `multiple` every key is caught and let out by itself.
 */
export function KeyBank<Value extends string>({
  label,
  options,
  value: given,
  defaultValue,
  onValueChange,
  multiple = false,
  tone = "red",
  disabled = false,
  className,
}: {
  label: string;
  options: readonly KeyOption<Value>[];
  /** The keys that are in. Without `multiple` there is always one. */
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[]) => void;
  multiple?: boolean;
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}) {
  const [value, set] = useValue<readonly Value[]>(
    given,
    defaultValue ?? (multiple || !options[0] ? [] : [options[0].value]),
    onValueChange as (value: readonly Value[]) => void,
  );
  const play = useFeel();
  return (
    <ToggleGroup
      data-slot="key-bank"
      data-feel=""
      aria-label={label}
      multiple={multiple}
      disabled={disabled}
      value={value as Value[]}
      onValueChange={(next) => {
        // A bank of one never stands empty: the last key cannot be pulled out.
        if (!multiple && !next.length) return play("stop", { loud: 0.7 });
        const more = next.length > value.length || !multiple;
        const at = options.findIndex((o) =>
          more
            ? next.includes(o.value) && !value.includes(o.value)
            : value.includes(o.value) && !next.includes(o.value),
        );
        set(next as Value[]);
        play(more ? "latch" : "release", {
          at: options.length > 1 ? 0.3 + (at / (options.length - 1)) * 0.4 : 0.5,
        });
      }}
      className={cn(
        housing,
        slot,
        "inline-flex max-w-full gap-[2px] rounded-[max(4px,min(var(--r-control)*1.2,13px))] p-[4px] pb-0 data-disabled:opacity-50",
        className,
      )}
    >
      {options.map((o) => (
        <Key
          key={o.value}
          option={o}
          on={value.includes(o.value)}
          tone={tone}
          disabled={disabled}
        />
      ))}
    </ToggleGroup>
  );
}
