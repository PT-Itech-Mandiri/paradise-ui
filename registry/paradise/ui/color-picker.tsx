"use client";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { IconCheck } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { focus, pressSmall, touch } from "@/registry/paradise/lib/look";
import { Input } from "@/registry/paradise/ui/input";
import { Slider } from "@/registry/paradise/ui/slider";

/** Hue 0 to 359, saturation and brightness 0 to 1. */
export type Hsv = { h: number; s: number; v: number };

/** `#abc`, `AABBCC` and the like as `#aabbcc`, or null for what is not a colour. */
export function normalHex(text: string): string | null {
  const raw = text.trim().replace(/^#/, "").toLowerCase();
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/.test(raw)) return null;
  return `#${raw.length === 3 ? raw.replaceAll(/./g, "$&$&") : raw}`;
}
export function hsvToHex({ h, s, v }: Hsv): string {
  const part = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))))
      .toString(16)
      .padStart(2, "0");
  };
  return `#${part(5)}${part(3)}${part(1)}`;
}
export function hexToHsv(hex: string): Hsv {
  const n = Number.parseInt((normalHex(hex) ?? "#000000").slice(1), 16);
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const v = Math.max(r, g, b);
  const d = v - Math.min(r, g, b);
  const h = !d ? 0 : v === r ? (g - b) / d : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  // Not rounded: a whole degree would change some colours on the way back.
  return { h: (h * 60 + 360) % 360, s: v ? d / v : 0, v };
}
const within = (n: number, high: number) => Math.min(high, Math.max(0, n));

type State = { hex: string; hsv: Hsv; set: (next: Partial<Hsv> | string) => void; off: boolean };
const Context = React.createContext<State | null>(null);
function usePicker() {
  const state = React.use(Context);
  if (!state) throw new Error("The parts of a colour picker need a ColorPicker above them");
  return state;
}
export type Swatch = { value: string; label: string };

/**
 * One colour, as `#rrggbb`. Without children it shows the area, the brightness, the field and, when there are some, the
 * swatches; with children only those you put in.
 */
export function ColorPicker({
  value,
  defaultValue = "#3366cc",
  onValueChange,
  swatches,
  label = "Colour",
  disabled = false,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  swatches?: readonly Swatch[];
  label?: string;
  disabled?: boolean;
}) {
  const [own, setOwn] = React.useState(() => hexToHsv(defaultValue));
  const hex = value === undefined ? hsvToHex(own) : (normalHex(value) ?? "#000000");
  // Grey and black have no hue of their own. The one that was chosen is kept while the colour stays the same.
  const hsv = hsvToHex(own) === hex ? own : hexToHsv(hex);
  const set = (next: Partial<Hsv> | string) => {
    if (disabled) return;
    const to = typeof next === "string" ? hexToHsv(next) : { ...hsv, ...next };
    setOwn(to);
    if (hsvToHex(to) !== hex) onValueChange?.(hsvToHex(to));
  };
  return (
    <Context value={{ hex, hsv, set, off: disabled }}>
      <div
        role="group"
        aria-label={label}
        data-slot="color-picker"
        className={cn(
          "flex w-full max-w-72 min-w-0 flex-col gap-3",
          disabled && "opacity-50",
          className,
        )}
        {...props}
      >
        {children ?? (
          <>
            <ColorArea />
            <ColorBrightness />
            <ColorHex />
            {swatches && <ColorSwatches swatches={swatches} />}
          </>
        )}
      </div>
    </Context>
  );
}
/** Hue goes across, saturation up. Left and right change the hue, up and down the saturation; with shift in steps of ten. */
export function ColorArea({
  label = "Hue and saturation",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const { hex, hsv, set, off } = usePicker();
  const at = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (!box.width || !box.height) return;
    set({
      h: Math.round(within((e.clientX - box.left) / box.width, 1) * 359),
      s: 1 - within((e.clientY - box.top) / box.height, 1),
    });
  };
  const keys = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    const s = Math.round(hsv.s * 100);
    const h = Math.round(hsv.h);
    const to: Partial<Record<string, Partial<Hsv>>> = {
      ArrowLeft: { h: within(h - step, 359) },
      ArrowRight: { h: within(h + step, 359) },
      ArrowUp: { s: within(s + step, 100) / 100 },
      ArrowDown: { s: within(s - step, 100) / 100 },
      PageUp: { s: within(s + 10, 100) / 100 },
      PageDown: { s: within(s - 10, 100) / 100 },
      Home: { h: 0 },
      End: { h: 359 },
    };
    const next = to[e.key];
    if (!next) return;
    e.preventDefault();
    set(next);
  };
  return (
    <div
      role="slider"
      aria-label={label}
      aria-roledescription="two way slider"
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={Math.round(hsv.h)}
      aria-valuetext={`Hue ${Math.round(hsv.h)} degrees, saturation ${Math.round(hsv.s * 100)} percent, ${hex}`}
      aria-disabled={off || undefined}
      tabIndex={off ? -1 : 0}
      data-slot="color-area"
      onKeyDown={keys}
      onPointerDown={(e) => {
        if (off || e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        at(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture?.(e.pointerId) && at(e)}
      className={cn(
        "relative h-40 w-full cursor-crosshair touch-none rounded-(--r-field) border border-edge select-none aria-disabled:cursor-not-allowed",
        focus,
        className,
      )}
    >
      {/* The colours are what is being chosen, so they are written out and not taken from the theme. */}
      <span aria-hidden className="absolute inset-0 rounded-[inherit] bg-white" />
      <span
        aria-hidden
        className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <span
        aria-hidden
        data-slot="color-thumb"
        className="pointer-events-none absolute size-5 -translate-1/2 rounded-full border-2 border-card shadow-(--sh-knob) ring-1 ring-foreground"
        style={{
          left: `${(hsv.h / 359) * 100}%`,
          top: `${(1 - hsv.s) * 100}%`,
          backgroundColor: hex,
        }}
      />
    </div>
  );
}
export function ColorBrightness({
  label = "Brightness",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const { hsv, set, off } = usePicker();
  return (
    <Slider
      label={label}
      className={className}
      disabled={off}
      value={Math.round(hsv.v * 100)}
      onValueChange={(v) => set({ v: Number(v) / 100 })}
    />
  );
}
/** The colour as text. It takes three or six digits; escape puts back what was there. */
export function ColorHex({
  label = "Hex colour",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const { hex, set, off } = usePicker();
  // What is typed counts for the colour it was typed over. Another one from elsewhere takes its place.
  const [draft, setDraft] = React.useState<{ text: string; over: string; wrong: boolean } | null>(
    null,
  );
  const typed = draft?.over === hex ? draft : null;
  const done = () => {
    if (!typed) return;
    const next = normalHex(typed.text);
    if (!next) return setDraft({ ...typed, wrong: true });
    set(next);
    setDraft(null);
  };
  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <span
        aria-hidden
        data-slot="color-preview"
        className="size-(--h-md) shrink-0 rounded-(--r-field) border border-edge"
        style={{ backgroundColor: hex }}
      />
      <Input
        aria-label={label}
        aria-invalid={typed?.wrong || undefined}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        maxLength={7}
        disabled={off}
        className="font-mono"
        value={typed?.text ?? hex}
        onChange={(e) => {
          const text = e.target.value;
          // Six digits are a whole colour. Three may be the start of six, so they wait for enter.
          const whole = /^#?[\da-f]{6}$/i.test(text.trim()) ? normalHex(text) : null;
          if (whole) set(whole);
          setDraft({ text, over: whole ?? hex, wrong: false });
        }}
        onBlur={done}
        onKeyDown={(e) => {
          if (e.key === "Enter") done();
          if (e.key === "Escape" && typed) {
            e.preventDefault();
            e.stopPropagation();
            setDraft(null);
          }
        }}
      />
    </div>
  );
}
/** Black or white, whichever is read on that colour. */
const on = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 150 ? "#000" : "#fff";
};
/** Ready colours, one of them chosen. The arrows go between them. */
export function ColorSwatches({
  swatches,
  label = "Swatches",
  className,
}: {
  swatches: readonly Swatch[];
  label?: string;
  className?: string;
}) {
  const { hex, set, off } = usePicker();
  return (
    <RadioGroup
      aria-label={label}
      data-slot="color-swatches"
      value={hex}
      onValueChange={(v) => set(v)}
      disabled={off}
      className={cn("flex flex-wrap gap-2", className)}
    >
      {swatches.map((swatch) => {
        const colour = normalHex(swatch.value) ?? "#000000";
        return (
          <Radio.Root
            key={swatch.value}
            value={colour}
            aria-label={swatch.label}
            title={swatch.label}
            className={cn(
              "flex size-7 cursor-pointer items-center justify-center rounded-full border border-edge data-disabled:cursor-not-allowed",
              focus,
              pressSmall,
              touch,
            )}
            style={{ backgroundColor: colour }}
          >
            <Radio.Indicator className="flex">
              <IconCheck aria-hidden className="size-4" stroke={3} style={{ color: on(colour) }} />
            </Radio.Indicator>
          </Radio.Root>
        );
      })}
    </RadioGroup>
  );
}
