"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { wheel } from "@/registry/paradise/lib/glyphs";
import { finger, ground, hand, paint, ring, TONE, type Tone } from "@/registry/paradise/lib/paint";
import { SPRINGS, type Spring, useSpring } from "@/registry/paradise/lib/spring";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";
import { Glyph } from "@/registry/paradise/ui/glyph";

const root = cva(
  cn(
    paint,
    ring,
    hand,
    finger,
    "group/push relative inline-block cursor-pointer rounded-(--round) border-0 bg-transparent p-0 pb-(--depth) align-middle font-extrabold text-(--on) disabled:cursor-not-allowed disabled:opacity-50",
  ),
  {
    variants: {
      size: {
        sm: "[--depth:5px] [--round:clamp(3px,var(--r-control),11px)] text-[13px]",
        md: "[--depth:7px] [--round:clamp(4px,var(--r-control)*1.25,15px)] text-[15px]",
        lg: "[--depth:9px] [--round:clamp(5px,var(--r-control)*1.6,19px)] text-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);
const ROOM = {
  sm: "h-9 min-w-9 px-3.5 gap-1.5",
  md: "h-12 min-w-12 px-5.5 gap-2",
  lg: "h-15 min-w-15 px-8 gap-2.5",
};
export type PushSize = keyof typeof ROOM;

/** Pressed with a finger, the mouse or a key: a spring from 0, up, to 1, down. A short tap still goes all the way. */
export function usePress(
  draw: (at: number, speed: number) => void,
  { rest = 0, disabled = false }: { rest?: number; disabled?: boolean } = {},
) {
  const play = useFeel();
  const spring = useSpring(rest, SPRINGS.press, draw);
  const held = React.useRef<{ since: number } | null>(null);
  const lean = React.useRef(0);
  const later = React.useRef(0);
  React.useEffect(() => {
    if (!held.current) spring.to(rest, { set: SPRINGS.pop });
  }, [rest, spring]);
  React.useEffect(() => () => clearTimeout(later.current), []);
  const down = (e?: React.PointerEvent<HTMLElement>) => {
    if (disabled || held.current || (e && e.button !== 0)) return;
    clearTimeout(later.current);
    held.current = { since: performance.now() };
    if (e) {
      const r = e.currentTarget.getBoundingClientRect();
      lean.current = ((e.clientX - r.left) / r.width) * 2 - 1;
    } else lean.current = 0;
    spring.to(1, { set: SPRINGS.press });
    play("down");
  };
  const up = () => {
    if (!held.current) return;
    const wait = Math.max(0, 80 - (performance.now() - held.current.since));
    held.current = null;
    later.current = window.setTimeout(() => {
      spring.to(rest, { set: SPRINGS.pop });
      play("up");
    }, wait);
  };
  return {
    spring,
    lean,
    down,
    up,
    on: {
      onPointerDown: down,
      onPointerUp: up,
      onPointerLeave: up,
      onPointerCancel: up,
      onBlur: up,
      onKeyDown: (e: React.KeyboardEvent) =>
        (e.key === " " || e.key === "Enter") && !e.repeat && down(),
      onKeyUp: (e: React.KeyboardEvent) => (e.key === " " || e.key === "Enter") && up(),
    },
  };
}
/** Moves a cap between its two ends, and the shadow it throws. Further in, less light falls on it. */
export function moveCap(
  cap: HTMLElement | null,
  shadow: HTMLElement | null,
  at: number,
  lean: number,
) {
  const shade = cap?.querySelector<HTMLElement>("[data-shade]");
  if (shade) shade.style.opacity = Math.max(0, Math.min(1, at)).toFixed(3);
  if (cap)
    cap.style.transform = `translate3d(0, calc(var(--depth) * ${(at * 0.86).toFixed(4)}), 0) rotate(${(lean * at * 0.7).toFixed(3)}deg)`;
  if (shadow) {
    shadow.style.opacity = Math.max(0, 1 - at * 0.6).toFixed(3);
  }
}
/** A new paint comes over the top and the side together. */
const repaint =
  "transition-[background-color,box-shadow] duration-(--m-pop) motion-reduce:transition-none";
/** What a cap is made of: a soft shadow on the ground, the side, and the matte top. */
export function PushBody({
  cap,
  shadow,
  children,
  className,
  under,
  size = "md",
}: {
  cap: React.Ref<HTMLSpanElement>;
  shadow: React.Ref<HTMLSpanElement>;
  children: React.ReactNode;
  className?: string;
  /** Between the paint and the words: a colour that comes in, a bar that fills. */
  under?: React.ReactNode;
  size?: PushSize;
}) {
  return (
    <>
      <span
        ref={shadow}
        aria-hidden
        className={cn("absolute inset-x-[2px] bottom-0 h-1/2 rounded-(--round)", ground)}
      />
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-1/4 bottom-0 rounded-(--round) bg-(--wall) shadow-[inset_0_-2px_0_var(--foot)]",
          repaint,
        )}
      />
      <span
        ref={cap}
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-(--round) bg-(--cap) will-change-transform",
          repaint,
          ROOM[size],
          className,
        )}
      >
        {under}
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-(--round) shadow-[inset_0_1px_0_var(--rim),inset_0_-2px_0_var(--dim)]",
            repaint,
          )}
        />
        <span
          data-shade
          aria-hidden
          className="absolute inset-0 rounded-(--round) bg-black/14 opacity-0"
        />
        {children}
      </span>
    </>
  );
}
type State = "idle" | "busy" | "done";
export type PushButtonProps = Omit<React.ComponentProps<"button">, "onClick"> &
  VariantProps<typeof root> & {
    tone?: Tone;
    /** Only an icon, as wide as it is high. Give it an `aria-label`. */
    square?: boolean;
    /** Kept from outside. Without it a promise from `onClick` sets it. */
    state?: State;
    onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
  };
/**
 * A button with a depth. It goes down under the finger within a frame, leans to where it is pressed, and comes up on a
 * spring. When `onClick` gives a promise it stays down while the wheel turns, and comes up with a tick.
 */
export function PushButton({
  className,
  size,
  tone = "red",
  square = false,
  state: given,
  onClick,
  children,
  disabled,
  type = "button",
  ...props
}: PushButtonProps) {
  const cap = React.useRef<HTMLSpanElement>(null);
  const shadow = React.useRef<HTMLSpanElement>(null);
  const [own, setOwn] = React.useState<State>("idle");
  const state = given ?? own;
  const play = useFeel();
  const press = usePress((at) => moveCap(cap.current, shadow.current, at, press.lean.current), {
    rest: state === "busy" ? 0.72 : 0,
    disabled: disabled || state === "busy",
  });
  const back = React.useRef(0);
  React.useEffect(() => () => clearTimeout(back.current), []);
  const click = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (state === "busy") return;
    const work = onClick?.(e);
    if (!(work instanceof Promise)) return;
    setOwn("busy");
    work.then(
      () => {
        setOwn("done");
        play("done");
        back.current = window.setTimeout(() => setOwn("idle"), 1500);
      },
      () => setOwn("idle"),
    );
  };
  const s = size ?? "md";
  const part =
    "col-start-1 row-start-1 flex items-center justify-center gap-[inherit] transition-[translate,opacity] duration-(--m-pop) ease-(--ease) motion-reduce:transition-none";
  return (
    <button
      // Merged, not overwritten: as the trigger or the close of a popup it is given handlers of its own, and a plain spread
      // would put them in place of the ones that make it go down and sound.
      {...mergeProps<"button">(
        {
          type,
          disabled,
          "aria-busy": state === "busy" || undefined,
          "aria-disabled": state === "busy" || undefined,
          // Done paints the whole button, the side under the cap too.
          className: cn(TONE[state === "done" ? "teal" : tone], root({ size }), className),
          onClick: click,
          ...press.on,
        },
        props,
      )}
      data-slot="push-button"
      data-state={state}
      data-feel=""
    >
      <PushBody
        cap={cap}
        shadow={shadow}
        size={s}
        className={square ? "px-0" : undefined}
      >
        <span className="relative grid gap-[inherit]">
          <span
            className={cn(
              part,
              "[&_svg]:size-[1.3em] [&_svg]:shrink-0",
              state !== "idle" && "-translate-y-3 opacity-0",
            )}
          >
            {children}
          </span>
          <span
            aria-hidden
            className={cn(
              part,
              state === "idle" && "translate-y-3 opacity-0",
              state === "done" && "opacity-0",
            )}
          >
            <Glyph
              icon={wheel}
              filled
              className={cn(
                "size-[1.55em]",
                state === "busy" &&
                  "animate-[spin_1.6s_linear_infinite] motion-reduce:animate-pulse",
              )}
            />
          </span>
          <span className={cn(part, state === "done" ? "text-white" : "opacity-0")}>
            <DrawnTick on={state === "done"} className="size-[1.6em]" />
          </span>
        </span>
      </PushBody>
      <span role="status" className="sr-only">
        {state === "busy" ? "Working" : state === "done" ? "Done" : ""}
      </span>
    </button>
  );
}
export { TONE as pushTones, root as pushRoot };
export type { Spring, Tone };
