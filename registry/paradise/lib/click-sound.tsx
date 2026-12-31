"use client";
import * as React from "react";
import {
  desk,
  LEVEL,
  sound as ring,
  type Sound,
  type SoundOptions,
  type Volume,
  VOLUMES,
} from "@/registry/paradise/lib/sound";

export type { Sound, Volume };

let line: { ctx: AudioContext; input: GainNode; rest: number } | undefined;
const last = new Map<Sound, number>();
let busy: number[] = [];
/** Only after a click: a browser lets no page speak before that, and nobody should pay for a context that stays silent. */
function hear(kind: Sound, volume: Volume, options?: SoundOptions) {
  if (typeof AudioContext === "undefined" || navigator.userActivation?.hasBeenActive === false)
    return;
  if (!line) {
    const ctx = new AudioContext({ latencyHint: "interactive" });
    line = { ctx, input: desk(ctx), rest: 0 };
  }
  const { ctx, input } = line;
  // The browser pauses it for a call, another tab or a sleep. We pause it after half a minute without a sound.
  if (ctx.state !== "running") void ctx.resume();
  clearTimeout(line.rest);
  line.rest = window.setTimeout(() => void ctx.suspend(), 30_000);
  const now = performance.now();
  busy = busy.filter((t) => now - t < 90);
  if (now - (last.get(kind) ?? 0) < 14 || busy.length > 9) return;
  last.set(kind, now);
  busy.push(now);
  input.gain.setValueAtTime(LEVEL[volume], ctx.currentTime);
  ring(ctx, input, kind, ctx.currentTime, options);
}
/** What a phone that can, taps back, in milliseconds. */
const TAP: Partial<Record<Sound, number | number[]>> = {
  notch: 4,
  key: 8,
  latch: 12,
  release: 8,
  lever: 18,
  trip: [10, 30, 24],
  stamp: 26,
  bolt: [6, 38, 6, 38, 14],
  stop: 14,
  deny: [12, 70, 12],
};

type Feel = { volume: Volume; setVolume: (to: Volume) => void; toggle: () => void };
const Context = React.createContext<Feel>({
  volume: "off",
  setVolume: () => undefined,
  toggle: () => undefined,
});

const waiting = new Set<() => void>();
const memory = new Map<string, string>();
const listen = (tell: () => void) => {
  waiting.add(tell);
  addEventListener("storage", tell);
  return () => {
    waiting.delete(tell);
    removeEventListener("storage", tell);
  };
};
/** The volume, and after a comma the one before it was turned off. */
const read = (key: string) => {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
};
const known = (v: string | undefined) => VOLUMES.find((x) => x === v);

/**
 * Sounds for the controls below it. They are off until someone turns them on, with `SoundKey` or `setVolume`, and the
 * choice is kept. `everywhere` also gives the ordinary parts their sound: buttons, switches, tabs, menus and sliders.
 */
export function FeelProvider({
  sound,
  volume: given,
  onVolumeChange,
  remember = "paradise-feel",
  everywhere = false,
  children,
}: {
  /** On or off from outside. Left away, people decide. */
  sound?: boolean;
  /** Kept from outside. */
  volume?: Volume;
  onVolumeChange?: (volume: Volume) => void;
  /** Where the browser keeps the choice. `null` keeps nothing. */
  remember?: string | null;
  everywhere?: boolean;
  children: React.ReactNode;
}) {
  const id = React.useId();
  const key = remember ?? id;
  const kept = React.useSyncExternalStore(
    listen,
    () => read(key),
    () => "",
  );
  const [now, before] = kept.split(",").map(known);
  const chosen = now === "off" ? before : now;
  const volume =
    given ?? (sound === undefined ? (now ?? "off") : sound ? (chosen ?? "normal") : "off");
  const tell = React.useRef(onVolumeChange);
  React.useLayoutEffect(() => {
    tell.current = onVolumeChange;
  });
  const feel = React.useMemo<Feel>(() => {
    const setVolume = (to: Volume) => {
      const text = to === "off" ? `off,${volume === "off" ? (chosen ?? "normal") : volume}` : to;
      memory.set(key, text);
      try {
        if (remember) localStorage.setItem(key, text);
      } catch {
        // A private window keeps it until it is closed.
      }
      for (const w of waiting) w();
      tell.current?.(to);
    };
    return {
      volume,
      setVolume,
      toggle: () => setVolume(volume === "off" ? (chosen ?? "normal") : "off"),
    };
  }, [volume, chosen, key, remember]);
  return (
    <Context value={feel}>
      {children}
      {everywhere && volume !== "off" && <Everywhere volume={volume} />}
    </Context>
  );
}
type Play = ((kind: Sound, options?: SoundOptions) => void) & Feel;
/**
 * `const play = useFeel()`, then `play("down")` where a control moves, or `play("notch", { at: 0.7 })` where the pitch
 * should follow the value. It is silent until the sound is on. `play.volume` and `play.setVolume` are the setting.
 */
export function useFeel(): Play {
  const feel = React.use(Context);
  return React.useMemo(
    () =>
      Object.assign((kind: Sound, options?: SoundOptions) => {
        if (feel.volume !== "off") hear(kind, feel.volume, options);
        const tap = TAP[kind];
        if (tap && matchMedia("(pointer: coarse)").matches) navigator.vibrate?.(tap);
      }, feel),
    [feel],
  );
}
/** The ordinary parts know nothing of sound. One listener on the page finds out what was touched. */
function Everywhere({ volume }: { volume: Volume }) {
  React.useEffect(() => {
    const play = (kind: Sound, options?: SoundOptions) => hear(kind, volume, options);
    const part = (e: Event, what: string) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>(what) : null;
      return el && !el.closest("[data-feel],[data-disabled],:disabled,[aria-disabled=true]")
        ? el
        : null;
    };
    const BUTTON =
      "button:not([role]),a[data-slot=button],[role=button],[data-slot=select-trigger],button[role=combobox]";
    const CHOICE =
      "[role=switch],[role=checkbox],[role=radio],[role=tab],[role=option],[role^=menuitem]";
    const SLIDER = "[data-slot=slider],input[type=range]";
    let held = false;
    let sliding: Element | null = null;
    const down = (e: Event) => {
      if (!part(e, BUTTON) || held) return;
      held = true;
      play("down");
    };
    const up = () => {
      if (held) play("up");
      held = false;
      sliding = null;
    };
    const typed = (e: KeyboardEvent) =>
      (e.key === "Enter" || e.key === " ") && !e.repeat && down(e);
    const chosen = (e: Event) => {
      const el = part(e, CHOICE);
      const role = el?.getAttribute("role");
      if (!el || !role) return;
      if (role === "switch") play(el.getAttribute("aria-checked") === "true" ? "release" : "latch");
      else if (role === "checkbox" || role === "radio") play("key");
      else {
        const row = [...(el.parentElement?.querySelectorAll(`[role=${role}]`) ?? [])];
        play("notch", { at: row.length > 1 ? row.indexOf(el) / (row.length - 1) : 0.5 });
      }
    };
    // A slider tells its value to the field inside it, so that is asked after each move.
    const values = new WeakMap<Element, string>();
    const moved = (e: Event) => {
      if (e.type === "pointerdown") sliding = part(e, SLIDER);
      const s = e.type === "keydown" ? part(e, SLIDER) : sliding;
      if (!s) return;
      requestAnimationFrame(() => {
        for (const f of s.matches("input")
          ? [s as HTMLInputElement]
          : s.querySelectorAll("input")) {
          const was = values.get(f);
          if (was === f.value) continue;
          values.set(f, f.value);
          const [min, max] = [Number(f.min || 0), Number(f.max || 100)];
          if (was !== undefined)
            play("notch", { at: (Number(f.value) - min) / (max - min || 1), loud: 0.7 });
        }
      });
    };
    const on: [string, (e: never) => void][] = [
      ["pointerdown", down],
      ["pointerup", up],
      ["pointercancel", up],
      ["keydown", typed],
      ["keyup", up],
      ["click", chosen],
      ["pointerdown", moved],
      ["pointermove", moved],
      ["keydown", moved],
    ];
    for (const [name, f] of on)
      document.addEventListener(name, f as (e: Event) => void, { capture: true, passive: true });
    return () => {
      for (const [name, f] of on)
        document.removeEventListener(name, f as (e: Event) => void, { capture: true });
    };
  }, [volume]);
  return null;
}
