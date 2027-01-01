"use client";
import { Dialog } from "@base-ui/react/dialog";
import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerPause,
  IconPlayerPlay,
  IconX,
} from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useDrag, useValue } from "@/registry/paradise/lib/drag";
import { calm } from "@/registry/paradise/lib/spring";
import { Springs } from "@/registry/paradise/lib/springs";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type Story = {
  id: string;
  /** Read aloud and written above the page. */
  title: string;
  node: React.ReactNode;
  /** How long it stays. 5 unless you say otherwise. */
  seconds?: number;
};
export type StoryMoment = "next" | "back" | "pause" | "play" | "end";
const HAND = { stiffness: 900, damping: 60 };
const HOME = { stiffness: 260, damping: 28 };
/** A press of this many milliseconds holds the page, a shorter one goes on. */
const HOLD = 220;

/**
 * Full pages that follow each other by themselves, each with a bar that fills. Press on the right to go on and on the left to
 * go back, hold to keep a page, pull it down to close. Arrow keys, Space and Escape do the same. With reduced motion nothing
 * goes on by itself.
 */
export function StoryPlayer({
  label,
  stories,
  open,
  onOpenChange,
  index,
  defaultIndex = 0,
  onIndexChange,
  onEnd,
  onMoment,
  className,
}: {
  /** What these stories are, read aloud. */
  label: string;
  stories: readonly Story[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** The last page has had its time. It closes as well. */
  onEnd?: () => void;
  onMoment?: (moment: StoryMoment) => void;
  /** For the page. */
  className?: string;
}) {
  const [at, setAt] = useValue(index, defaultIndex, onIndexChange);
  const [paused, setPaused] = React.useState(false);
  // Held by a finger, which is not the same as the button: it goes on when the finger leaves.
  const [held, setHeld] = React.useState(false);
  const [still, setStill] = React.useState(false);
  const last = stories.length - 1;
  const popup = React.useRef<HTMLDivElement>(null);
  const page = React.useRef<HTMLDivElement>(null);
  const fill = React.useRef<HTMLSpanElement>(null);
  const run = React.useRef<Animation | null>(null);
  const close = () => onOpenChange(false);
  const go = (dir: 1 | -1) => {
    if (dir > 0 && at >= last) {
      onMoment?.("end");
      onEnd?.();
      return close();
    }
    onMoment?.(dir > 0 ? "next" : "back");
    // At the first page it begins again.
    if (at + dir < 0) {
      if (run.current) run.current.currentTime = 0;
      return;
    }
    setAt(at + dir);
  };
  const latest = React.useRef(go);
  React.useLayoutEffect(() => {
    latest.current = go;
  });
  const wait = paused || held;
  const waits = React.useRef(wait);
  React.useLayoutEffect(() => {
    waits.current = wait;
    if (wait) run.current?.pause();
    else run.current?.play();
  }, [wait]);
  const seconds = stories[at]?.seconds ?? 5;
  /** The bar is the clock: one animation, which a browser draws without the page, and which can be held. */
  const clock = React.useCallback(
    (e: HTMLSpanElement | null) => {
      fill.current = e;
      run.current?.cancel();
      run.current = null;
      const quiet = calm();
      setStill(quiet);
      if (!e || quiet || !e.animate) return;
      const a = e.animate([{ transform: "scaleX(0)" }, { transform: "none" }], {
        duration: seconds * 1000,
        fill: "both",
      });
      a.onfinish = () => latest.current(1);
      if (waits.current) a.pause();
      run.current = a;
    },
    [seconds],
  );
  // A tab that is not looked at does not go on.
  React.useEffect(() => {
    if (!open) return;
    const see = () => setHeld(document.hidden);
    document.addEventListener("visibilitychange", see);
    return () => document.removeEventListener("visibilitychange", see);
  }, [open]);
  const [m] = React.useState(
    () =>
      new Springs({ y: 0 }, HOME, ({ y }) => {
        const e = page.current;
        if (!e) return;
        e.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale(${(1 - Math.min(0.12, Math.abs(y) / 2600)).toFixed(4)})`;
      }),
  );
  React.useLayoutEffect(() => {
    if (!open) return;
    setPaused(false);
    setHeld(false);
    m.to({ y: 0 }, { now: true });
  }, [open, m]);
  React.useEffect(() => () => m.stop(), [m]);
  const pressed = React.useRef(0);
  const drag = useDrag({
    start: (_, e) => {
      // What is on the page can be used.
      if ((e.target as Element).closest("a,button,input,select,textarea,[role=button]"))
        return false;
      pressed.current = performance.now();
      setHeld(true);
    },
    move: (d) => {
      if (calm() || !d.moved || Math.abs(d.dx) > Math.abs(d.dy)) return;
      m.to({ y: d.dy > 0 ? d.dy : d.dy * 0.15 }, { set: HAND });
    },
    end: (d) => {
      setHeld(false);
      const side = Math.abs(d.dx) > Math.abs(d.dy);
      if (d.moved && !side && d.dy + d.vy * 0.15 > 130) return close();
      m.to({ y: 0 }, { set: HOME });
      if (d.moved) return side && Math.abs(d.dx) > 40 ? go(d.dx < 0 ? 1 : -1) : undefined;
      if (performance.now() - pressed.current > HOLD) return;
      const w = page.current?.offsetWidth ?? 1;
      go(d.x < -w / 6 ? -1 : 1);
    },
  });
  const story = stories[at];
  const quiet = "text-[#f4f1ea] hover:bg-[rgb(244_241_234/0.14)]";
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-[#14121e] transition-opacity duration-(--m-box) data-ending-style:opacity-0 starting:opacity-0 motion-reduce:transition-none sm:bg-[rgb(20_18_30/0.9)]" />
        <Dialog.Popup
          ref={popup}
          data-slot="story-player"
          initialFocus={popup}
          className="fixed inset-0 z-50 flex items-center justify-center gap-4 overflow-hidden outline-none transition-[opacity,translate] duration-(--m-box) ease-(--ease) data-ending-style:translate-y-6 data-ending-style:opacity-0 starting:translate-y-6 starting:opacity-0 motion-reduce:transition-none sm:p-6"
          onClick={(e) => e.target === e.currentTarget && close()}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            else if (e.key === "ArrowLeft") go(-1);
            else if (e.key === " " && !(e.target as Element).closest("button,a,input,textarea")) {
              setPaused(!paused);
              onMoment?.(paused ? "play" : "pause");
            } else return;
            e.preventDefault();
          }}
        >
          <IconButton
            variant="ghost"
            label="Page before"
            disabled={!at}
            className={cn(quiet, "max-sm:hidden")}
            onClick={() => go(-1)}
          >
            <IconChevronLeft />
          </IconButton>
          <div
            ref={page}
            className="flex h-full w-full min-w-0 flex-col will-change-transform sm:aspect-9/16 sm:max-h-[760px] sm:w-auto"
          >
            <div className="flex shrink-0 flex-col gap-1 px-3 pt-3 pb-2 text-[#f4f1ea] sm:px-0 sm:pt-0">
              <div aria-hidden className="flex gap-1">
                {stories.map((s, i) => (
                  <span
                    key={s.id}
                    className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-[rgb(244_241_234/0.3)]"
                  >
                    {i <= at && (
                      <span
                        // A new bar for a new page, so that the clock begins anew.
                        key={i === at ? "now" : "done"}
                        ref={i === at ? clock : undefined}
                        className="block size-full origin-left rounded-full bg-[#f4f1ea]"
                      />
                    )}
                  </span>
                ))}
              </div>
              <div className="flex min-w-0 items-center gap-1">
                <Dialog.Title className="sr-only">{label}</Dialog.Title>
                <p aria-live="polite" className="min-w-0 flex-1 truncate font-semibold">
                  {story?.title}
                  <span className="sr-only">
                    , {at + 1} of {stories.length}
                  </span>
                </p>
                {!still && (
                  <IconButton
                    variant="ghost"
                    label={paused ? "Go on" : "Pause"}
                    className={quiet}
                    onClick={() => {
                      setPaused(!paused);
                      onMoment?.(paused ? "play" : "pause");
                    }}
                  >
                    {paused ? <IconPlayerPlay /> : <IconPlayerPause />}
                  </IconButton>
                )}
                <IconButton variant="ghost" label="Close" className={quiet} onClick={close}>
                  <IconX />
                </IconButton>
              </div>
            </div>
            <div
              data-slot="story-pages"
              className={cn(
                "relative isolate min-h-0 flex-1 cursor-pointer touch-none overflow-hidden bg-[#14121e] select-none sm:rounded-[min(var(--r-box),18px)]",
                className,
              )}
              {...drag}
            >
              {stories.map((s, i) =>
                Math.abs(i - at) > 1 ? null : (
                  <div
                    key={s.id}
                    inert={i !== at}
                    aria-hidden={i !== at}
                    data-side={i < at ? "before" : i > at ? "after" : undefined}
                    // The next one comes over this one from the side, and leaves the same way when one goes back.
                    className="absolute inset-0 overflow-hidden bg-card text-card-foreground transition-transform duration-[calc(var(--m-box)*1.7)] ease-(--ease) will-change-transform data-[side=after]:translate-x-full data-[side=before]:-translate-x-1/4 motion-reduce:transition-none"
                    style={{ zIndex: i }}
                  >
                    {s.node}
                  </div>
                ),
              )}
            </div>
            {/* On a phone the page itself is pressed; a screen reader and a keyboard have these. */}
            <div className="sr-only sm:hidden">
              <button type="button" disabled={!at} onClick={() => go(-1)}>
                Page before
              </button>
              <button type="button" onClick={() => go(1)}>
                {at < last ? "Next page" : "Close the stories"}
              </button>
            </div>
          </div>
          <IconButton
            variant="ghost"
            label={at < last ? "Next page" : "Close the stories"}
            className={cn(quiet, "max-sm:hidden")}
            onClick={() => go(1)}
          >
            <IconChevronRight />
          </IconButton>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
