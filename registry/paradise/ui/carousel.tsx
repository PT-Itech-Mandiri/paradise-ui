"use client";
import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerPause,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useMedia } from "@/registry/paradise/hooks/use-media";
import { focus, press } from "@/registry/paradise/lib/look";
import { Glide } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { pageList } from "@/registry/paradise/ui/pagination";

type State = {
  index: number;
  count: number;
  loop: boolean;
  autoplay: number;
  stopped: boolean;
  setStopped: (stopped: boolean) => void;
  go: (to: number) => void;
  setCount: (count: number) => void;
  setIndex: (index: number) => void;
  track: React.RefObject<HTMLDivElement | null>;
  /** Where a scroll of ours is going. Until it is there, the places on the way are not told. */
  goal: React.RefObject<number | null>;
};
const Context = React.createContext<State | null>(null);
function useCarousel() {
  const state = React.use(Context);
  if (!state) throw new Error("Carousel parts belong inside <Carousel>");
  return state;
}

/** Where a slide starts, no further than the box scrolls. */
const placeOf = (box: HTMLElement, slide: HTMLElement) =>
  Math.min(slide.offsetLeft, Math.max(0, box.scrollWidth - box.clientWidth));
const slidesOf = (box: HTMLElement) => [...box.children] as HTMLElement[];
const calm = (el: Element) =>
  (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) ||
  getComputedStyle(el).getPropertyValue("--motion").trim() === "0";

/**
 * Slides side by side that snap into place: swipe, drag with the mouse, press the buttons or use the arrow keys. It only moves by
 * itself when `autoplay` says so, and waits under the mouse, with the focus inside, and for a reader who wants less movement.
 */
export function Carousel({
  label,
  index: given,
  defaultIndex = 0,
  onIndexChange,
  loop = false,
  autoplay = 0,
  className,
  children,
  onKeyDown,
  ...props
}: React.ComponentProps<"section"> & {
  label: string;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** From the last on to the first. */
  loop?: boolean;
  /** Milliseconds on each slide. 0 stays still. */
  autoplay?: number;
}) {
  const [own, setOwn] = React.useState(defaultIndex);
  const [count, setCount] = React.useState(0);
  const [over, setOver] = React.useState(false);
  const [within, setWithin] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const less = useMedia("(prefers-reduced-motion: reduce)");
  const track = React.useRef<HTMLDivElement>(null);
  const goal = React.useRef<number>(null);
  const index = Math.min(Math.max(0, given ?? own), Math.max(0, count - 1));
  const setIndex = (to: number) => {
    if (to === index) return;
    setOwn(to);
    onIndexChange?.(to);
  };
  const go = (to: number) => {
    if (!count) return;
    setIndex(loop ? ((to % count) + count) % count : Math.min(Math.max(0, to), count - 1));
  };
  // Also when the place is set from outside.
  React.useEffect(() => {
    const box = track.current;
    const slide = box && slidesOf(box)[index];
    if (!box || !slide) return;
    const left = placeOf(box, slide);
    if (Math.abs(box.scrollLeft - left) < 2) return;
    goal.current = left;
    box.scrollTo?.({ left, behavior: calm(box) ? "auto" : "smooth" });
  }, [index, count]);
  const runs = autoplay > 0 && count > 1 && !over && !within && !stopped && !less;
  const next = React.useRef(() => {});
  React.useLayoutEffect(() => {
    next.current = () => {
      if (!document.hidden) go(index === count - 1 ? 0 : index + 1);
    };
  });
  React.useEffect(() => {
    if (!runs) return;
    const t = setTimeout(() => next.current(), autoplay);
    return () => clearTimeout(t);
  }, [runs, autoplay, index]);
  return (
    <Context
      value={{
        index,
        count,
        loop,
        autoplay,
        stopped,
        setStopped,
        go,
        setCount,
        setIndex,
        track,
        goal,
      }}
    >
      <section
        aria-roledescription="carousel"
        aria-label={label}
        data-slot="carousel"
        className={cn("flex w-full min-w-0 flex-col gap-3", className)}
        onPointerEnter={(e) => e.pointerType !== "touch" && setOver(true)}
        onPointerLeave={() => setOver(false)}
        onFocus={() => setWithin(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setWithin(false)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          const t = e.target as HTMLElement;
          if (e.defaultPrevented || t.matches("input,textarea,select,video,audio")) return;
          const to = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 }[
            e.key
          ];
          if (to === undefined) return;
          e.preventDefault();
          go(to);
        }}
        {...props}
      >
        {children}
      </section>
    </Context>
  );
}

/** The box that scrolls. Its children are `CarouselSlide`s. */
export function CarouselViewport({ className, children, ...props }: React.ComponentProps<"div">) {
  const { track, goal, setCount, setIndex, autoplay, stopped } = useCarousel();
  const drag = React.useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const swallow = React.useRef(false);
  const slides = React.Children.count(children);
  React.useLayoutEffect(() => {
    const box = track.current;
    if (!box) return;
    // With several slides in view the last ones share a place, and that is one stop.
    const measure = () => {
      const all = slidesOf(box);
      setCount(box.clientWidth ? new Set(all.map((s) => placeOf(box, s))).size : all.length);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const size = new ResizeObserver(measure);
    size.observe(box);
    return () => size.disconnect();
  }, [slides, setCount, track]);
  const nearest = (box: HTMLElement) => {
    const far = slidesOf(box).map((s) => Math.abs(placeOf(box, s) - box.scrollLeft));
    return far.indexOf(Math.min(...far));
  };
  const lift = () => {
    const held = drag.current;
    drag.current = null;
    const box = track.current;
    if (!held?.moved || !box) return;
    swallow.current = true;
    // Asked before it snaps again: that alone would take it back.
    const now = box.scrollLeft;
    const pulled = held.left - now;
    let to = nearest(box);
    delete box.dataset.dragged;
    // A short pull is enough to go one on.
    const start = slidesOf(box).findIndex((s) => Math.abs(placeOf(box, s) - held.left) < 2);
    if (to === start && Math.abs(pulled) > 40)
      to = Math.min(Math.max(0, start - Math.sign(pulled)), slidesOf(box).length - 1);
    const slide = slidesOf(box)[to];
    if (!slide) return;
    const left = placeOf(box, slide);
    goal.current = left;
    setIndex(to);
    box.scrollTo?.({ left, behavior: calm(box) ? "auto" : "smooth" });
  };
  return (
    <div
      ref={track}
      data-slot="carousel-viewport"
      // A box that scrolls has to be reachable with the keys.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-live={autoplay && !stopped ? "off" : "polite"}
      className={cn(
        "relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain rounded-(--r-box) [scrollbar-width:none] data-dragged:cursor-grabbing data-dragged:snap-none data-dragged:select-none",
        focus,
        className,
      )}
      onScroll={(e) => {
        const box = e.currentTarget;
        if (goal.current !== null) {
          if (Math.abs(box.scrollLeft - goal.current) < 2) goal.current = null;
          return;
        }
        if (box.clientWidth) setIndex(nearest(box));
      }}
      onWheel={() => (goal.current = null)}
      onTouchStart={() => (goal.current = null)}
      onPointerDown={(e) => {
        swallow.current = false;
        goal.current = null;
        // A finger scrolls by itself.
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        if ((e.target as Element).closest("video,audio,input")) return;
        drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
      }}
      onPointerMove={(e) => {
        const held = drag.current;
        if (!held) return;
        const dx = e.clientX - held.x;
        if (!held.moved) {
          if (Math.abs(dx) < 5) return;
          held.moved = true;
          // Only now: taken at once, a press on something in a slide would never reach it.
          e.currentTarget.setPointerCapture?.(e.pointerId);
          e.currentTarget.dataset.dragged = "";
        }
        e.currentTarget.scrollLeft = held.left - dx;
      }}
      onPointerUp={lift}
      onPointerCancel={lift}
      onClickCapture={(e) => {
        if (!swallow.current) return;
        swallow.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onDragStart={(e) => e.preventDefault()}
      {...props}
    >
      {children}
    </div>
  );
}

/** One slide. It fills the box; give it `basis-1/2` or less to show several. */
export function CarouselSlide({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-slide"
      className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", className)}
      {...props}
    />
  );
}

function Arrow({
  by,
  label,
  ...props
}: React.ComponentProps<typeof Button> & { by: -1 | 1; label: string }) {
  const { index, count, loop, go } = useCarousel();
  return (
    <IconButton
      label={label}
      variant="outline"
      disabled={count < 2 || (!loop && (by < 0 ? index <= 0 : index >= count - 1))}
      focusableWhenDisabled
      onClick={() => go(index + by)}
      {...props}
    >
      {by < 0 ? <IconChevronLeft aria-hidden /> : <IconChevronRight aria-hidden />}
    </IconButton>
  );
}
export function CarouselPrevious(props: React.ComponentProps<typeof Button>) {
  return <Arrow by={-1} label="Previous slide" {...props} />;
}
export function CarouselNext(props: React.ComponentProps<typeof Button>) {
  return <Arrow by={1} label="Next slide" {...props} />;
}

/** Stops and starts what moves by itself. Nothing without `autoplay`. */
export function CarouselPlay(props: React.ComponentProps<typeof Button>) {
  const { autoplay, stopped, setStopped } = useCarousel();
  if (!autoplay) return null;
  return (
    <IconButton
      label={stopped ? "Start the slides" : "Stop the slides"}
      onClick={() => setStopped(!stopped)}
      {...props}
    >
      {stopped ? <IconPlayerPlay aria-hidden /> : <IconPlayerPause aria-hidden />}
    </IconButton>
  );
}

/** The numbers of the slides. */
export function CarouselPages({ className, ...props }: React.ComponentProps<"nav">) {
  const { index, count, go } = useCarousel();
  if (count < 2) return null;
  return (
    <nav
      aria-label="Slides"
      data-slot="carousel-pages"
      className={cn(
        "relative isolate flex flex-wrap items-center justify-center gap-1 data-glides:[&_[aria-current]]:border-transparent data-glides:[&_[aria-current]]:bg-transparent data-glides:[&_[aria-current]]:shadow-none",
        className,
      )}
      {...props}
    >
      <Glide
        to="[aria-current]"
        className="rounded-(--r-control) border-(length:--bw-control) border-edge bg-secondary"
      />
      {pageList(index + 1, count).map((p) =>
        typeof p === "number" ? (
          <Button
            key={p}
            size="sm"
            variant={p === index + 1 ? "secondary" : "ghost"}
            aria-label={`Slide ${p}`}
            aria-current={p === index + 1 ? "true" : undefined}
            onClick={() => go(p - 1)}
            className="min-w-(--h-sm) px-1.5! tabular-nums"
          >
            {p}
          </Button>
        ) : (
          <span key={p} aria-hidden className="w-(--h-sm) text-center text-muted-foreground">
            …
          </span>
        ),
      )}
    </nav>
  );
}

/** Small pictures of the slides, in the order of the slides. */
export function CarouselThumbnails({
  items,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  items: readonly { src: string; alt: string; thumb?: string; poster?: string }[];
}) {
  const { index, go } = useCarousel();
  const row = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const box = row.current;
    const el = box?.children[index] as HTMLElement | undefined;
    if (!box || !el) return;
    // Only the row scrolls, never the page.
    box.scrollTo?.({
      left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2,
      behavior: calm(box) ? "auto" : "smooth",
    });
  }, [index]);
  return (
    <div
      ref={row}
      data-slot="carousel-thumbnails"
      className={cn("relative flex gap-2 overflow-x-auto p-1", className)}
      {...props}
    >
      {items.map((item, i) => (
        <button
          // oxlint-disable-next-line react/no-array-index-key
          key={i}
          type="button"
          aria-label={`Show ${item.alt}`}
          aria-current={i === index ? "true" : undefined}
          onClick={() => go(i)}
          className={cn(
            "size-14 shrink-0 cursor-pointer overflow-hidden rounded-(--r-control) border-2 border-edge bg-muted p-0 opacity-60 aria-current:border-primary aria-current:opacity-100 hover:opacity-100",
            focus,
            press,
          )}
        >
          <img
            src={item.thumb ?? item.poster ?? item.src}
            alt=""
            draggable={false}
            className="size-full object-cover"
          />
        </button>
      ))}
    </div>
  );
}
