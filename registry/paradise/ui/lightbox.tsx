"use client";
import { Dialog as Primitive } from "@base-ui/react/dialog";
import { mergeProps } from "@base-ui/react/merge-props";
import {
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconX,
  IconZoomIn,
  IconZoomOut,
} from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { Turn } from "@/registry/paradise/lib/motion";
import { buttonVariants } from "@/registry/paradise/ui/button";
import { backdrop, modal } from "@/registry/paradise/ui/dialog";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type MediaItem = {
  src: string;
  /** What is seen, read aloud. */
  alt: string;
  /** A picture unless said otherwise. */
  type?: "image" | "video";
  caption?: React.ReactNode;
  /** A still of a video. */
  poster?: string;
  /** A smaller picture for a grid. */
  thumb?: string;
  /** The name of the file when it is saved. */
  name?: string;
};

const MAX = 5;
type View = { src: string; s: number; x: number; y: number };
type Box = {
  id: string;
  items: readonly MediaItem[];
  index: number;
  item: MediaItem | undefined;
  loop: boolean;
  go: (to: number) => void;
  view: View;
  /** `px` and `py` are from the middle of the stage: that point stays where it is. */
  zoom: (to: (s: number) => number, px?: number, py?: number) => void;
  pan: (dx: number, dy: number) => void;
  stage: React.RefObject<HTMLDivElement | null>;
};
const Context = React.createContext<Box | null>(null);
function useBox() {
  const box = React.use(Context);
  if (!box) throw new Error("Lightbox parts belong inside <Lightbox>");
  return box;
}

/** One picture or video at a time over the page. The parts inside read the same list and place. */
export function Lightbox({
  items,
  index: given,
  defaultIndex = 0,
  onIndexChange,
  loop = false,
  children,
  ...props
}: Omit<Primitive.Root.Props, "children"> & {
  items: readonly MediaItem[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** From the last on to the first. */
  loop?: boolean;
  children: React.ReactNode;
}) {
  const id = React.useId();
  const [own, setOwn] = React.useState(defaultIndex);
  const last = Math.max(0, items.length - 1);
  const index = Math.min(Math.max(0, given ?? own), last);
  const item = items[index];
  const src = item?.src ?? "";
  const [kept, setView] = React.useState<View>({ src, s: 1, x: 0, y: 0 });
  // Another picture starts as a whole again.
  if (kept.src !== src) setView({ src, s: 1, x: 0, y: 0 });
  const view = kept.src === src ? kept : { src, s: 1, x: 0, y: 0 };
  const stage = React.useRef<HTMLDivElement>(null);
  const bound = React.useCallback((v: View): View => {
    const x = ((stage.current?.clientWidth ?? 0) * (v.s - 1)) / 2;
    const y = ((stage.current?.clientHeight ?? 0) * (v.s - 1)) / 2;
    return { ...v, x: Math.min(x, Math.max(-x, v.x)), y: Math.min(y, Math.max(-y, v.y)) };
  }, []);
  const zoom = React.useCallback<Box["zoom"]>(
    (to, px = 0, py = 0) =>
      setView((v) => {
        const s = Math.min(MAX, Math.max(1, to(v.s)));
        const k = s / v.s;
        return bound({ ...v, s, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
      }),
    [bound],
  );
  const pan = React.useCallback(
    (dx: number, dy: number) => setView((v) => bound({ ...v, x: v.x + dx, y: v.y + dy })),
    [bound],
  );
  const go = (to: number) => {
    const n = items.length;
    if (!n) return;
    const next = loop ? ((to % n) + n) % n : Math.min(Math.max(0, to), n - 1);
    if (next === index) return;
    setOwn(next);
    onIndexChange?.(next);
  };
  return (
    <Context value={{ id, items, index, item, loop, go, view, zoom, pan, stage }}>
      <Primitive.Root
        {...props}
        onOpenChange={(open, details) => {
          if (!open) setView({ src, s: 1, x: 0, y: 0 });
          props.onOpenChange?.(open, details);
        }}
      >
        {children}
      </Primitive.Root>
    </Context>
  );
}

/** Opens the box at one of the items. */
export function LightboxTrigger({
  index = 0,
  onClick,
  ...props
}: Primitive.Trigger.Props & { index?: number }) {
  const box = useBox();
  return (
    <Primitive.Trigger
      data-lightbox={`${box.id}${index}`}
      {...props}
      // Merged, so the trigger's own handler and the press of what it renders both run.
      {...mergeProps<"button">({ onClick: () => box.go(index) }, { onClick })}
    />
  );
}

/** The whole screen of it. Without children: the bar, the stage and the caption. */
export function LightboxContent({
  label = "Media viewer",
  className,
  children,
  onKeyDown,
  ...props
}: Primitive.Popup.Props & { label?: string }) {
  const box = useBox();
  const keys = (e: React.KeyboardEvent) => {
    // A video answers its own keys.
    if (e.target instanceof HTMLMediaElement || e.altKey || e.ctrlKey || e.metaKey) return;
    const zoomed = box.view.s > 1;
    const act: Record<string, () => void> = {
      ArrowLeft: () => (zoomed ? box.pan(60, 0) : box.go(box.index - 1)),
      ArrowRight: () => (zoomed ? box.pan(-60, 0) : box.go(box.index + 1)),
      ArrowUp: () => box.pan(0, 60),
      ArrowDown: () => box.pan(0, -60),
      Home: () => box.go(0),
      End: () => box.go(box.items.length - 1),
      "+": () => box.zoom((s) => s * 1.5),
      "=": () => box.zoom((s) => s * 1.5),
      "-": () => box.zoom((s) => s / 1.5),
      "0": () => box.zoom(() => 1),
    };
    const run = act[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  };
  return (
    <Primitive.Portal>
      <Primitive.Backdrop className={backdrop} />
      <Primitive.Popup
        data-slot="lightbox-content"
        aria-label={label}
        finalFocus={() =>
          document.querySelector<HTMLElement>(`[data-lightbox="${box.id}${box.index}"]`) ?? true
        }
        className={cn(
          modal,
          "inset-0 m-auto h-[calc(100dvh-1rem)] max-h-none w-[calc(100%-1rem)] overflow-clip sm:h-[calc(100dvh-3rem)] sm:w-[calc(100%-3rem)]",
          className,
        )}
        {...mergeProps<"div">({ onKeyDown: keys }, { onKeyDown })}
        {...props}
      >
        {children ?? (
          <>
            <LightboxBar />
            <LightboxStage />
            <LightboxCaption />
          </>
        )}
      </Primitive.Popup>
    </Primitive.Portal>
  );
}

/** Where in the list one is, zoom, save and close. */
export function LightboxBar({
  closeLabel = "Close",
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { closeLabel?: string }) {
  const { item, index, items, view, zoom } = useBox();
  const picture = item && item.type !== "video";
  return (
    <div
      data-slot="lightbox-bar"
      className={cn("flex items-center gap-1 p-2 pl-4", className)}
      {...props}
    >
      <span
        aria-live="polite"
        className="mr-auto text-(length:--fs-small) whitespace-nowrap text-muted-foreground tabular-nums"
      >
        {items.length ? `${index + 1} of ${items.length}` : "Nothing to show"}
      </span>
      {children}
      {picture && (
        <>
          <IconButton
            label="Zoom out"
            disabled={view.s <= 1}
            focusableWhenDisabled
            onClick={() => zoom((s) => s / 1.5)}
          >
            <IconZoomOut aria-hidden />
          </IconButton>
          <IconButton
            label="Zoom in"
            disabled={view.s >= MAX}
            focusableWhenDisabled
            onClick={() => zoom((s) => s * 1.5)}
          >
            <IconZoomIn aria-hidden />
          </IconButton>
        </>
      )}
      {item && (
        <a
          data-slot="button"
          href={item.src}
          download={item.name ?? true}
          aria-label="Download"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
        >
          <IconDownload aria-hidden />
        </a>
      )}
      <Primitive.Close render={<IconButton label={closeLabel} />}>
        <IconX aria-hidden />
      </Primitive.Close>
    </div>
  );
}

type Point = { x: number; y: number };
const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) || 1;

/** The picture or video. Wheel, pinch and a double click zoom, a drag pans, and a swipe goes on. */
export function LightboxStage({ className, ...props }: React.ComponentProps<"div">) {
  const { item, index, items, loop, go, view, zoom, pan, stage } = useBox();
  const points = React.useRef(new Map<number, Point>());
  const swipe = React.useRef<Point | null>(null);
  const [held, setHeld] = React.useState(false);
  const video = item?.type === "video";
  const middle = (el: Element, p: Point) => {
    const r = el.getBoundingClientRect();
    return [p.x - r.left - r.width / 2, p.y - r.top - r.height / 2] as const;
  };
  // React listens to the wheel passively, so the page would scroll along.
  const listen = React.useCallback(
    (el: HTMLDivElement | null) => {
      stage.current = el;
      if (!el || video) return;
      const wheel = (e: WheelEvent) => {
        e.preventDefault();
        const to = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002));
        zoom((s) => s * to, ...middle(el, { x: e.clientX, y: e.clientY }));
      };
      el.addEventListener("wheel", wheel, { passive: false });
      return () => el.removeEventListener("wheel", wheel);
    },
    [stage, video, zoom],
  );
  const lift = (e: React.PointerEvent) => {
    const from = swipe.current;
    points.current.delete(e.pointerId);
    if (points.current.size) return;
    setHeld(false);
    swipe.current = null;
    if (!from || view.s > 1 || e.type === "pointercancel") return;
    const [dx, dy] = [e.clientX - from.x, e.clientY - from.y];
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(index - Math.sign(dx));
  };
  const end = (by: number) => !loop && (by < 0 ? index <= 0 : index >= items.length - 1);
  return (
    <div
      data-slot="lightbox-stage"
      className={cn("relative min-h-0 flex-1 overflow-clip bg-muted", className)}
      {...props}
    >
      <div
        ref={listen}
        data-zoom={view.s}
        className={cn(
          "absolute inset-0 select-none",
          !video && "touch-none",
          view.s > 1 && (held ? "cursor-grabbing" : "cursor-grab"),
        )}
        onDoubleClick={(e) => {
          if (video) return;
          const at = middle(e.currentTarget, { x: e.clientX, y: e.clientY });
          zoom((s) => (s > 1 ? 1 : 2.5), ...at);
        }}
        onPointerDown={(e) => {
          if (video || e.button !== 0) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          points.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          // Two fingers zoom, they never turn the page.
          swipe.current = points.current.size === 1 ? { x: e.clientX, y: e.clientY } : null;
          setHeld(true);
        }}
        onPointerMove={(e) => {
          const was = points.current.get(e.pointerId);
          if (!was) return;
          const now = { x: e.clientX, y: e.clientY };
          const other = [...points.current].find(([id]) => id !== e.pointerId)?.[1];
          points.current.set(e.pointerId, now);
          if (!other) return pan(now.x - was.x, now.y - was.y);
          const grow = apart(now, other) / apart(was, other);
          const at = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 };
          zoom((s) => s * grow, ...middle(e.currentTarget, at));
          pan((now.x - was.x) / 2, (now.y - was.y) / 2);
        }}
        onPointerUp={lift}
        onPointerCancel={lift}
      >
        <Turn as="div" way="side" on={index} className="size-full">
          {item &&
            (video ? (
              // Captions belong to the file; none can be made up here.
              // oxlint-disable-next-line jsx-a11y/media-has-caption
              <video
                key={item.src}
                src={item.src}
                poster={item.poster}
                aria-label={item.alt}
                controls
                playsInline
                preload="metadata"
                className="size-full object-contain"
              />
            ) : (
              <img
                key={item.src}
                src={item.src}
                alt={item.alt}
                draggable={false}
                style={{ translate: `${view.x}px ${view.y}px`, scale: String(view.s) }}
                className={cn(
                  "size-full object-contain",
                  !held && "transition-[translate,scale] duration-(--m-fast) ease-(--ease)",
                )}
              />
            ))}
        </Turn>
      </div>
      {items.length > 1 &&
        ([-1, 1] as const).map((by) => (
          <IconButton
            key={by}
            label={by < 0 ? "Previous" : "Next"}
            variant="outline"
            disabled={end(by)}
            focusableWhenDisabled
            onClick={() => go(index + by)}
            className={cn("absolute! top-[calc(50%-var(--h-md)/2)]", by < 0 ? "left-2" : "right-2")}
          >
            {by < 0 ? <IconChevronLeft aria-hidden /> : <IconChevronRight aria-hidden />}
          </IconButton>
        ))}
    </div>
  );
}

export function LightboxCaption({ className, children, ...props }: React.ComponentProps<"div">) {
  const { item } = useBox();
  const words = children ?? item?.caption;
  if (!words) return null;
  return (
    <div
      data-slot="lightbox-caption"
      className={cn(
        "max-h-28 overflow-y-auto px-4 py-3 text-center text-(length:--fs-control) text-muted-foreground",
        className,
      )}
      {...props}
    >
      {words}
    </div>
  );
}
