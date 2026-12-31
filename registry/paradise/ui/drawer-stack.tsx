"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useDrag, useValue } from "@/registry/paradise/lib/drag";
import { hand, housing, plate, ring, slot } from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";

export type DrawerItem = { id: string; label: string; note?: string; children: React.ReactNode };
const FRONT = 56;
const RUN = { stiffness: 250, damping: 26 };
const HELD = { stiffness: 1500, damping: 72 };

function One({
  item,
  at,
  open,
  below,
  room,
  onTurn,
}: {
  item: DrawerItem;
  at: number;
  open: boolean;
  /** An open one above it has pushed this one down. */
  below: boolean;
  room: number;
  onTurn: (open: boolean) => void;
}) {
  const id = React.useId();
  const front = React.useRef<HTMLDivElement>(null);
  const tray = React.useRef<HTMLDivElement>(null);
  const play = useFeel();
  // Where this drawer is, and how far its tray has come out from under it.
  const place = useSpring(below ? room : 0, RUN, (y) => {
    if (front.current) front.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
  });
  const run = useSpring(open ? 1 : 0, RUN, (x) => {
    if (!tray.current) return;
    tray.current.style.transform = `translate3d(0, ${((Math.min(1.02, x) - 1) * room).toFixed(2)}px, 0)`;
    tray.current.style.visibility = x < 0.01 ? "hidden" : "visible";
  });
  React.useEffect(() => place.to(below ? room : 0, { set: RUN }), [below, room, place]);
  React.useEffect(() => run.to(open ? 1 : 0, { set: RUN }), [open, run]);
  const turn = (to: boolean) => {
    if (to !== open) play(to ? "slide" : "stop", { at: to ? 0.6 : 0.4 });
    run.to(to ? 1 : 0, { set: RUN });
    if (to !== open) onTurn(to);
  };
  const from = React.useRef(0);
  const drag = useDrag({
    start: () => {
      from.current = run.at;
    },
    // While a hand pulls, the tray comes with it. The ones below make room once it is let go.
    move: ({ dy, moved }) =>
      moved && run.to(Math.max(0, Math.min(1, from.current + dy / room)), { set: HELD }),
    end: ({ moved, vy }) => moved && turn(run.target + vy / room / 6 > (open ? 0.75 : 0.25)),
  });
  return (
    <div ref={front} className="absolute inset-x-0" style={{ top: at * FRONT, zIndex: 20 - at }}>
      <div
        className="absolute inset-x-1.5 overflow-hidden"
        style={{ top: FRONT - 6, height: room + 4 }}
        inert={!open}
      >
        <div
          ref={tray}
          id={id}
          role="region"
          aria-labelledby={`${id}-l`}
          className={cn(
            slot,
            "flex h-full flex-col rounded-b-[8px] p-2 pt-2.5 will-change-transform",
          )}
        >
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[4px] bg-card px-3.5 py-3 text-sm text-card-foreground">
            {item.children}
          </div>
        </div>
      </div>
      <h3 className="relative m-0">
        <button
          id={`${id}-l`}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => turn(!open)}
          {...drag}
          className={cn(
            ring,
            hand,
            "relative flex w-full cursor-grab touch-pan-x items-center gap-3 rounded-[max(3px,min(var(--r-control)*0.8,8px))] bg-(--body) px-3.5 text-left shadow-[inset_0_1px_0_color-mix(in_oklab,var(--body)_92%,white),inset_0_-3px_0_var(--body-dim),0_2px_3px_rgb(0_0_0/0.28)] focus-visible:-outline-offset-2 active:cursor-grabbing",
          )}
          style={{ height: FRONT - 3 }}
        >
          {/* A card in a frame, as on an archive */}
          <span className="min-w-0 rounded-[3px] bg-card px-2.5 py-1 text-card-foreground shadow-[0_0_0_2px_#7b8089,inset_0_1px_2px_rgb(0_0_0/0.25)]">
            <span className="block truncate text-sm leading-5 font-bold">{item.label}</span>
          </span>
          {item.note && (
            <span className="truncate text-xs font-semibold text-foreground/75">{item.note}</span>
          )}
          {/* The grip */}
          <span
            aria-hidden
            className="ml-auto h-[15px] w-16 shrink-0 rounded-b-[9px] rounded-t-[3px] bg-[#5d626a] shadow-[inset_0_-4px_0_#42464d,0_3px_4px_rgb(0_0_0/0.3)]"
          />
        </button>
      </h3>
    </div>
  );
}

/**
 * Drawers on rails: pull one out or tap it, and the one that was open goes back. The cabinet is as high as it will ever
 * get, so nothing on the page moves. Long content scrolls inside its tray.
 */
export function DrawerStack({
  label,
  items,
  value: given,
  defaultValue = null,
  onValueChange,
  room = 168,
  className,
}: {
  label: string;
  items: readonly DrawerItem[];
  /** The one that is open. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /** How deep a tray is, in pixels. */
  room?: number;
  className?: string;
}) {
  const [open, set] = useValue<string | null>(given, defaultValue, onValueChange);
  const at = items.findIndex((i) => i.id === open);
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="drawer-stack"
      data-feel=""
      className={cn(
        housing,
        plate,
        "w-full max-w-md rounded-[max(4px,min(var(--r-control)*1.2,14px))] p-2.5",
        className,
      )}
    >
      <div
        className={cn(
          slot,
          "relative overflow-hidden rounded-[max(3px,min(var(--r-control)*0.8,9px))]",
        )}
        style={{ height: items.length * FRONT + room + 4 }}
      >
        <div className="absolute inset-x-1 top-1 bottom-0">
          {items.map((item, i) => (
            <One
              key={item.id}
              item={item}
              at={i}
              open={item.id === open}
              below={at >= 0 && i > at}
              room={room}
              onTurn={(to) => set(to ? item.id : null)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
