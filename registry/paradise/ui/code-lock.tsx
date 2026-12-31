"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag } from "@/registry/paradise/lib/drag";
import { Turn } from "@/registry/paradise/lib/motion";
import { hand, housing, paint, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { calm, SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

const HIGH = 46;
/** A wheel with a blank and ten digits. */
const FACES = ["", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const place = (digit: string) => Math.max(0, FACES.indexOf(digit));

function Wheel({ digit, active }: { digit: string; active: boolean }) {
  const strip = React.useRef<HTMLSpanElement>(null);
  const roll = useSpring(place(digit), SPRINGS.roll, (at) => {
    for (const [i, el] of [...(strip.current?.children ?? [])].entries()) {
      const s = (el as HTMLElement).style;
      const off = i - at;
      s.transform = `translate3d(0, ${(off * 100).toFixed(2)}%, 0)`;
      s.visibility = Math.abs(off) < 1.1 ? "visible" : "hidden";
    }
  });
  React.useEffect(() => roll.to(place(digit)), [digit, roll]);
  return (
    <span className="relative block h-full flex-1 overflow-hidden border-x border-black/70 first:border-l-0 last:border-r-0">
      <span ref={strip} className="absolute inset-0">
        {FACES.map((f) => (
          <span key={f || "blank"} className="absolute inset-0 flex items-center justify-center">
            {f || <span className="h-[3px] w-3 rounded-full bg-[#8a847b]" />}
          </span>
        ))}
      </span>
      <span
        className={cn(
          "absolute inset-x-2 bottom-[5px] h-[3px] rounded-full bg-[#f0be00] opacity-0 transition-opacity duration-(--m-fast) motion-reduce:transition-none",
          active && "opacity-100",
        )}
      />
    </span>
  );
}

/**
 * A combination lock for a short code: a release, a PIN, a pickup number. Type it, paste it, or turn the wheels. The right
 * one lets the shackle jump open, a wrong one shakes the lock and turns it back.
 */
export function CodeLock({
  label,
  length = 4,
  check,
  onOpen,
  wrong = "That is not the code",
  right = "Open",
  tone = "navy",
  disabled = false,
  className,
}: {
  label: string;
  length?: number;
  /** Says whether the code is right. Ask the server here, never compare it in the browser. */
  check: (code: string) => boolean | Promise<boolean>;
  onOpen?: (code: string) => void;
  wrong?: string;
  right?: string;
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  const [code, setCode] = React.useState("");
  const [state, setState] = React.useState<"shut" | "asking" | "open" | "wrong">("shut");
  const [focused, setFocused] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const shackle = React.useRef<HTMLSpanElement>(null);
  const body = React.useRef<HTMLDivElement>(null);
  const play = useFeel();
  const lift = useSpring(0, { stiffness: 620, damping: 17 }, (at) => {
    if (shackle.current)
      shackle.current.style.transform = `translate3d(0, ${(-at * 15).toFixed(2)}px, 0)`;
  });
  const shake = useSpring(0, { stiffness: 1500, damping: 18 }, (at) => {
    if (body.current) body.current.style.transform = `translate3d(${(at * 9).toFixed(2)}px, 0, 0)`;
  });
  const back = React.useRef(0);
  React.useEffect(() => () => clearTimeout(back.current), []);
  const ask = async (full: string) => {
    setState("asking");
    const ok = await check(full);
    if (ok) {
      setState("open");
      lift.to(1);
      play("lever", { at: 0.6 });
      onOpen?.(full);
      return;
    }
    setState("wrong");
    play("deny");
    if (!calm()) shake.to(0, { kick: 62 });
    back.current = window.setTimeout(() => setCode(""), 520);
  };
  const change = (text: string) => {
    const next = text.replace(/\D/g, "").slice(0, length);
    if (next === code || state === "open" || state === "asking") return;
    clearTimeout(back.current);
    if (state === "wrong") setState("shut");
    setCode(next);
    if (next.length !== code.length || next !== code)
      play("notch", { at: 0.3 + next.length / (length * 2) });
    if (next.length === length) void ask(next);
  };
  const turning = React.useRef({ i: 0, was: 0 });
  const drag = useDrag({
    disabled: disabled || state === "open" || state === "asking",
    start: (d, e) => {
      const wide = e.currentTarget.clientWidth;
      const i = Math.max(0, Math.min(length - 1, Math.floor(((d.x + wide / 2) / wide) * length)));
      turning.current = { i, was: place(code[i] ?? "") || 1 };
    },
    move: ({ dy, moved }) => {
      const { i, was } = turning.current;
      if (!moved || i > code.length) return;
      const digit = String((((was - 1 - Math.round(dy / 22)) % 10) + 10) % 10);
      if (code[i] === digit) return;
      const next = `${code.slice(0, i)}${digit}${code.slice(i + 1)}`;
      if (state === "wrong") setState("shut");
      setCode(next);
      play("notch", { at: 0.3 + Number(digit) / 22 });
    },
    end: ({ moved }) => {
      if (moved && code.length === length) void ask(code);
      input.current?.focus();
    },
  });
  const words =
    state === "open" ? right : state === "wrong" ? wrong : state === "asking" ? "Checking" : label;
  const steel = "border-[#8b9098] dark:border-[#747981]";
  return (
    <div
      data-slot="code-lock"
      data-feel=""
      data-state={state}
      className={cn(
        housing,
        "inline-flex flex-col items-center",
        disabled && "opacity-50",
        className,
      )}
      style={{ width: Math.max(168, length * 42 + 28) }}
    >
      <span aria-hidden className="relative h-[66px] w-full">
        <span
          ref={shackle}
          className={cn(
            "absolute top-[17px] left-1/2 -ml-[45px] h-[62px] w-[90px] rounded-t-[45px] border-[13px] border-b-0",
            steel,
          )}
        >
          {/* The notch the bolt goes into, in sight once it is open */}
          <span className="absolute -right-[13px] bottom-[13px] h-[7px] w-[6px] rounded-l-[2px] bg-[#4b4f57]" />
          <span className="absolute -inset-[13px] rounded-t-[45px] border-r-[6px] border-black/18" />
        </span>
      </span>
      <div
        ref={body}
        className={cn(
          TONE[tone],
          paint,
          "relative z-1 w-full rounded-[max(5px,min(var(--r-control)*1.3,15px))] bg-(--cap) p-3.5 pb-4 shadow-[inset_0_1px_0_var(--rim),0_7px_0_var(--wall),0_10px_12px_rgb(0_0_0/0.22)]",
        )}
      >
        <div className="relative h-[46px] cursor-pointer" {...drag} style={{ height: HIGH }}>
          <input
            ref={input}
            id={id}
            aria-label={label}
            aria-invalid={state === "wrong" || undefined}
            aria-describedby={`${id}-s`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={length}
            value={code}
            disabled={disabled}
            readOnly={state === "open" || state === "asking"}
            onChange={(e) => change(e.target.value)}
            onFocus={(e) => {
              setFocused(true);
              e.target.setSelectionRange(code.length, code.length);
            }}
            onBlur={() => setFocused(false)}
            className={cn(
              hand,
              "peer absolute inset-0 z-1 size-full cursor-pointer touch-none opacity-0",
            )}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 flex overflow-hidden rounded-[max(3px,min(var(--r-control)*0.7,8px))] bg-[#23211f] text-2xl font-extrabold text-[#f4efe6] tabular-nums peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-(--on)"
          >
            {Array.from({ length }, (_, i) => (
              // oxlint-disable-next-line react/no-array-index-key
              <Wheel
                key={i}
                digit={code[i] ?? ""}
                active={focused && state !== "open" && i === Math.min(code.length, length - 1)}
              />
            ))}
            <span className="absolute inset-0 bg-[linear-gradient(rgb(0_0_0/0.6),transparent_32%,transparent_70%,rgb(0_0_0/0.5))] shadow-[inset_0_2px_3px_rgb(0_0_0/0.6)]" />
          </span>
        </div>
        <Turn
          aria-hidden
          on={words}
          way="fade"
          className="mt-2 flex min-h-8 items-center justify-center text-center text-[13px] leading-4 font-bold text-(--on)"
        >
          {words}
        </Turn>
      </div>
      <span id={`${id}-s`} role="status" className="sr-only">
        {state === "wrong" ? wrong : state === "open" ? right : ""}
      </span>
    </div>
  );
}
