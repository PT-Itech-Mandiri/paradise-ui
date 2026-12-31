"use client";
import * as React from "react";

/**
 * The movements that CSS cannot do alone. Times and curves come from the style (`--m-*`, `--ease-*` in the theme), so
 * `--motion: 0` on `:root`, or a reader who wants less movement, stops all of it here too. Everything starts from where a
 * thing is seen right now, so it can turn round half way.
 */
const styleOf = (el: Element) => getComputedStyle(el);
/** A value such as `calc(180ms * 1)`: numbers that are multiplied, in milliseconds or pixels. 0 when the theme lacks it. */
export function read(el: Element, name: string): number {
  const all = styleOf(el)
    .getPropertyValue(name)
    .match(/[\d.]+(ms|s)?/g);
  return all
    ? all.reduce((n, v) => n * Number.parseFloat(v) * (/[\d.]s$/.test(v) ? 1000 : 1), 1)
    : 0;
}
/** A time and a curve of the style, for `animate`. Null when nothing should move. */
function pace(el: Element, time = "--m-glide", curve = "--ease-glide", more = 1) {
  const duration = read(el, time) * more;
  return duration && typeof el.animate === "function"
    ? { duration, easing: styleOf(el).getPropertyValue(curve).trim() || "ease-out" }
    : null;
}
type Pace = ReturnType<typeof pace>;
/** Plays frames with a time and a curve of the style. Null when nothing should move. */
export function play(
  el: Element,
  frames: Keyframe[],
  time?: string,
  curve?: string,
  more?: number,
) {
  const how = pace(el, time, curve, more);
  return how && el.animate(frames, how);
}
/**
 * Runs `then` when a movement is over, however it ended: played to the end, or cancelled by whoever. What a movement leaves on an
 * element for as long as it lasts is taken away here, so nothing stays behind.
 */
export function over(a: Animation, then: () => void) {
  a.onfinish = then;
  a.oncancel = then;
}
/** Whether the last thing someone touched was a key. Lists answer keys at once and follow the mouse. */
let byKey = false;
if (typeof document !== "undefined") {
  document.addEventListener("keydown", () => (byKey = true), true);
  for (const t of ["pointermove", "pointerdown"] as const)
    document.addEventListener(t, () => (byKey = false), true);
}
/** Where `el` lies in `box`, without what a movement adds. */
function placeIn(el: HTMLElement, box: Element) {
  let [x, y] = [0, 0];
  for (let n: Element | null = el; n && n !== box; n = (n as HTMLElement).offsetParent) {
    x += (n as HTMLElement).offsetLeft;
    y += (n as HTMLElement).offsetTop;
  }
  return [x, y] as const;
}
const shift = (x: number, y: number) => `translate(${x}px,${y}px)`;

/**
 * A mark that goes to whichever element in the box around it fits `to`. Give the box `relative isolate` and
 * `[--row:transparent]`, then the lines in it leave their own ground to this one. `list` is for the line under the mouse: it is
 * quicker, and stands still when the keys move it.
 */
export function Glide({
  to,
  list = false,
  className = "",
}: {
  to: string;
  list?: boolean;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    const mark = ref.current;
    const box = mark?.parentElement;
    if (!mark || !box) return;
    let seen = false;
    const go = (still = false) => {
      const all = box.querySelectorAll<HTMLElement>(to);
      const el = all[0];
      if (!el || all.length > 1) {
        mark.style.opacity = "0";
        delete box.dataset.glides;
        seen = false;
        return;
      }
      mark.toggleAttribute("data-still", still || !seen || (list && byKey));
      const [x, y] = placeIn(el, box);
      Object.assign(mark.style, {
        opacity: "1",
        translate: `${x}px ${y}px`,
        width: `${el.offsetWidth}px`,
        height: `${el.offsetHeight}px`,
      });
      mark.dataset.tone = el.dataset.tone ?? "";
      box.dataset.glides = "";
      seen = true;
    };
    const names = [...to.matchAll(/\[([\w-]+)/g)].map((m) => m[1] ?? "");
    const change = new MutationObserver((list) => {
      if (list.some((m) => m.target !== mark && m.target !== box)) go();
      else if (list.some((m) => m.type === "childList")) go();
    });
    change.observe(box, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: names,
    });
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => go(true));
    // The observer calls once by itself, after the layout and before the picture. Asking here would cost a layout of its own.
    if (size) size.observe(box);
    else go(true);
    return () => {
      change.disconnect();
      size?.disconnect();
    };
  }, [to, list]);
  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="glide"
      style={{ opacity: 0 }}
      className={`pointer-events-none absolute top-0 left-0 -z-1 transition-[translate,width,height] ${list ? "duration-[calc(var(--m-glide)*0.45)]" : "duration-(--m-glide)"} ease-(--ease-mark) data-still:duration-0 ${className}`}
    />
  );
}

/**
 * Put it last in a box, and the box grows and shrinks with what is in it instead of jumping. It leaves out what someone types:
 * a field that grows must not run after the letters.
 */
export function Room({ clip = true }: { clip?: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const box = ref.current?.parentElement;
    if (!box || typeof ResizeObserver === "undefined") return;
    // The observer tells the first size with the next picture. To ask for it here would cost a layout on the way to that picture.
    let [w, h] = [0, 0];
    let run: Animation | null = null;
    let watched = true;
    const typing = () =>
      document.activeElement?.matches("textarea,[contenteditable]") &&
      box.contains(document.activeElement);
    const end = () => {
      run = null;
      inside.disconnect();
      delete box.dataset.moving;
      if (!watched) size.observe(box);
      watched = true;
    };
    const stop = () => {
      const a = run;
      run = null;
      a?.cancel();
    };
    const go = (from: number) => {
      stop();
      // What it wants to be, now that nothing holds it.
      [w, h] = [box.offsetWidth, box.offsetHeight];
      if (Math.abs(from - h) < 2 || !h) return end();
      const next = play(box, [{ height: `${from}px` }, { height: `${h}px` }]);
      if (!next) return end();
      run = next;
      // Not watched on the way: the browser would tell of a size that this very answer made.
      size.unobserve(box);
      watched = false;
      if (clip) box.dataset.moving = "";
      inside.observe(box, { childList: true, subtree: true, characterData: true });
      over(next, () => run === next && end());
    };
    const inside = new MutationObserver(() =>
      go(
        box.getBoundingClientRect().height /
          (box.getBoundingClientRect().width / box.offsetWidth || 1),
      ),
    );
    const size = new ResizeObserver(() => {
      if (run) return;
      const [was, wide] = [h, w];
      [w, h] = [box.offsetWidth, box.offsetHeight];
      if (was && h && wide === w && !typing()) go(was);
    });
    size.observe(box);
    return () => {
      stop();
      inside.disconnect();
      size.disconnect();
      delete box.dataset.moving;
    };
  }, [clip]);
  return <span ref={ref} hidden data-slot="room" />;
}

type Way = "up" | "side" | "pop" | "fade";
/**
 * Something that changes in its place: a number, an icon, a step. `on` says that it is another one. `up` comes from below when a
 * number grows and from above when it shrinks, `side` from the side that `on` goes to.
 */
export function Turn({
  on,
  way = "up",
  as: Tag = "span",
  ...props
}: Omit<React.HTMLAttributes<HTMLElement>, "on"> & {
  on: unknown;
  way?: Way;
  as?: "span" | "div";
}) {
  const ref = React.useRef<HTMLElement>(null);
  const last = React.useRef(on);
  React.useLayoutEffect(() => {
    const el = ref.current;
    const was = last.current;
    last.current = on;
    if (!el || Object.is(was, on)) return;
    const number = (v: unknown) => Number.parseFloat(String(v).replaceAll(/[^\d.-]/g, ""));
    const back = number(on) < number(was) ? -1 : 1;
    const far = read(el, "--m-slide");
    const from =
      way === "side"
        ? shift(far * back, 0)
        : way === "up"
          ? shift(0, far * back * 0.45)
          : way === "pop"
            ? `scale(${far ? 0.6 : 1})`
            : "none";
    for (const a of el.getAnimations?.() ?? []) a.cancel();
    play(
      el,
      [
        { opacity: 0, transform: from },
        { opacity: 1, transform: "none" },
      ],
      "--m-pop",
      "--ease",
    );
  }, [on, way]);
  return <Tag ref={ref as React.Ref<never>} {...props} />;
}

type Kept = { key: string; node: React.ReactNode; here: boolean };
/**
 * Holds what is taken away until it has gone. Give every child a key. A new one makes room and comes in, one that leaves closes its
 * room behind it, and one that comes back half way turns round. `row` is for things beside each other, such as tags.
 */
export function Presence({
  children,
  row = false,
  appear = false,
  still = false,
  onEmpty,
  className,
}: {
  children: React.ReactNode;
  row?: boolean;
  /** Move what is there from the start as well. */
  appear?: boolean;
  /** Nothing moves, such as in a very long list. */
  still?: boolean;
  onEmpty?: () => void;
  /** Of the box around each child. */
  className?: string;
}) {
  const [state, setState] = React.useState<{ from: React.ReactNode; kept: Kept[] }>({
    from: null,
    kept: [],
  });
  let { kept } = state;
  const first = React.useRef(!appear);
  React.useEffect(() => {
    first.current = still;
  }, [still]);
  if (state.from !== children) {
    const next: Kept[] = React.Children.toArray(children)
      .filter(React.isValidElement)
      .map((node) => ({ key: String(node.key), node, here: true }));
    // Those that left keep their place behind the one they stood after.
    kept.forEach((k, i) => {
      if (next.some((n) => n.key === k.key)) return;
      const before = kept
        .slice(0, i)
        .filter((b) => next.some((n) => n.key === b.key))
        .at(-1);
      next.splice(before ? next.findIndex((n) => n.key === before.key) + 1 : 0, 0, {
        ...k,
        here: false,
      });
    });
    kept = next;
    setState({ from: children, kept });
  }
  const gone = (key: string) =>
    setState((s) => {
      const left = s.kept.filter((k) => k.key !== key || k.here);
      if (!left.length && s.kept.length) queueMicrotask(() => onEmpty?.());
      return { ...s, kept: left };
    });
  return kept.map((k) => (
    <Guest
      key={k.key}
      here={k.here}
      still={first}
      row={row}
      className={className}
      onGone={() => gone(k.key)}
    >
      {k.node}
    </Guest>
  ));
}
const CAN = "a[href],button:not(:disabled),input:not(:disabled),select,textarea,[tabindex='0']";
/** Who takes something away with the keys goes on with the one beside it, not with the top of the page. */
function handOn(el: HTMLElement) {
  const now = document.activeElement;
  if (!now || !el.contains(now)) return;
  const at = [...el.querySelectorAll(CAN)].indexOf(now);
  const free = (e: Element | null | undefined) => e && !e.closest("[inert]");
  for (const beside of [el.nextElementSibling, el.previousElementSibling]) {
    const all = free(beside) ? [...(beside?.querySelectorAll<HTMLElement>(CAN) ?? [])] : [];
    const to = all[at] ?? all.at(-1);
    if (to) return to.focus({ preventScroll: true });
  }
  const all = [...document.querySelectorAll<HTMLElement>(CAN)].filter(
    (e) => free(e) && !el.contains(e) && e.offsetParent,
  );
  (
    all.find((e) => el.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) ?? all.at(-1)
  )?.focus({ preventScroll: true });
}
function Guest({
  here,
  still,
  row,
  className,
  onGone,
  children,
}: {
  here: boolean;
  still: React.RefObject<boolean>;
  row: boolean;
  className?: string;
  onGone: () => void;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const run = React.useRef<Animation>(null);
  const drawn = React.useRef(false);
  const leave = React.useRef(onGone);
  React.useLayoutEffect(() => {
    leave.current = onGone;
  });
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fresh = !drawn.current;
    drawn.current = true;
    if (!here) handOn(el);
    const stop = () => {
      const a = run.current;
      run.current = null;
      a?.cancel();
    };
    const end = () => {
      run.current = null;
      el.style.overflow = "";
      if (!here) leave.current();
    };
    if (still.current) {
      stop();
      end();
      return;
    }
    const size = row ? "width" : "height";
    const gap = row ? "marginInlineEnd" : "marginBottom";
    const space = el.parentElement
      ? Number.parseFloat(styleOf(el.parentElement)[row ? "columnGap" : "rowGap"]) || 0
      : 0;
    const at = styleOf(el);
    const shut = { [size]: "0px", [gap]: `${-space}px`, opacity: 0 };
    const from = fresh
      ? shut
      : { [size]: `${el.getBoundingClientRect()[size]}px`, [gap]: at[gap], opacity: at.opacity };
    stop();
    const full = { [size]: `${el.getBoundingClientRect()[size]}px`, [gap]: "0px", opacity: 1 };
    el.style.overflow = "clip";
    const a = play(el, [from, here ? full : shut], "--m-glide", "--ease-glide", here ? 1 : 0.75);
    // Without movement it only fades, or goes at once.
    const goes = a ?? (here ? null : play(el, [{ opacity: 1 }, { opacity: 0 }], "--m-out"));
    if (!goes) return end();
    run.current = goes;
    over(goes, () => run.current === goes && end());
    // Until React has taken it out of the page. What comes back cancels this first.
    if (!here) goes.effect?.updateTiming({ fill: "forwards" });
  }, [here, row, still]);
  return (
    <div
      ref={ref}
      inert={!here}
      data-leaving={here ? undefined : ""}
      className={className ?? (row ? "inline-flex" : "min-w-0")}
    >
      {children}
    </div>
  );
}

/**
 * Rows, lines or tags that keep their identity glide to their new place when `on` changes, and new ones fade in. The order in the
 * page is the new one at once; only what is seen follows. When most of them are others, or there are more than `most`, the box
 * fades in as one. Nothing moves while someone types.
 */
export function useOrder<T extends HTMLElement>(on: unknown, { most = 60, still = false } = {}) {
  const box = React.useRef<T>(null);
  const was = React.useRef(new Map<Element, readonly [number, number] | null>());
  const run = React.useRef(new Map<Element, Animation>());
  const last = React.useRef(on);
  const how = React.useRef<{ glide: Pace; fade: Pace }>({ glide: null, fade: null });
  const places = () => {
    const all = [...(box.current?.children ?? [])].filter(
      (e): e is HTMLElement => e instanceof HTMLElement && e.dataset.slot !== "glide",
    );
    // Too many to follow: then where they are is not asked for, as an answer costs a layout of the page.
    if (all.length > most) return new Map(all.map((e) => [e, null] as const));
    const round = box.current?.offsetParent ?? document.body;
    return new Map(all.map((e) => [e, placeIn(e, round)] as const));
  };
  // Looked up while the page still stands as it was: that costs nothing, and only when the order is about to change.
  if (!Object.is(last.current, on) && box.current) {
    was.current = places();
    how.current = { glide: pace(box.current), fade: pace(box.current, "--m-pop", "--ease") };
  }
  React.useLayoutEffect(() => {
    if (Object.is(last.current, on)) return;
    last.current = on;
    const old = was.current;
    was.current = new Map();
    const typing = byKey && document.activeElement?.matches("input,textarea");
    if (!old.size || still || typing || !box.current) return;
    // First everything is read, then everything moves. In turns the browser would work out the page again for every row.
    const { glide, fade } = how.current;
    const now = [...places()];
    const other = now.filter(([e]) => !old.has(e)).length;
    const begins = now[0]?.[0] === old.keys().next().value;
    // Mostly others, or too many to follow: then the box as one, which is far less work than every row by itself.
    if (other * 2 > now.length || now.some(([, at]) => !at) || [...old.values()].includes(null)) {
      for (const a of run.current.values()) a.cancel();
      run.current.clear();
      if (fade && (other * 2 > now.length || !begins))
        box.current.animate([{ opacity: 0.35 }, { opacity: 1 }], fade);
      return;
    }
    const moves = now.map(([e, at]) => {
      const then = old.get(e);
      if (!then || !at) return [e, null] as const;
      const seen = run.current.has(e) ? new DOMMatrixReadOnly(styleOf(e).transform) : null;
      return [e, [then[0] - at[0] + (seen?.m41 ?? 0), then[1] - at[1] + (seen?.m42 ?? 0)]] as const;
    });
    for (const [e, by] of moves) {
      if (by && Math.hypot(by[0], by[1]) < 1) continue;
      run.current.get(e)?.cancel();
      const a = by
        ? glide && e.animate([{ transform: shift(by[0], by[1]) }, { transform: "none" }], glide)
        : fade && e.animate([{ opacity: 0.35 }, { opacity: 1 }], fade);
      if (!a) continue;
      run.current.set(e, a);
      over(a, () => run.current.get(e) === a && run.current.delete(e));
    }
  });
  return box;
}

const last = new Map<string, { box: DOMRect; until: number }>();
/** Put it in a popup that has neighbours: opened right after one of its `group`, it comes from there and does not blink. */
export function Neighbour({ group }: { group: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const before = last.get(group);
    const near = before && before.until > performance.now() - 120 ? before.box : null;
    // It has no place before the first frame.
    const frame = requestAnimationFrame(() => {
      const box = el.getBoundingClientRect();
      last.set(group, { box, until: Number.POSITIVE_INFINITY });
      if (!near || byKey) return;
      const [x, y] = [near.left - box.left, near.top - box.top];
      // Only along the row or the column they stand in, never across what is between them.
      if (Math.min(Math.abs(x), Math.abs(y)) < 12 && Math.abs(x) + Math.abs(y) < 500)
        play(
          el,
          [{ transform: shift(x, y) }, { transform: "none" }],
          "--m-glide",
          "--ease-glide",
          0.7,
        );
    });
    return () => {
      cancelAnimationFrame(frame);
      last.set(group, { box: el.getBoundingClientRect(), until: performance.now() });
    };
  }, [group]);
  return <span ref={ref} hidden />;
}

/** No, not like that. */
export function shake(el: Element) {
  const far = read(el, "--m-shake");
  if (!far) return;
  play(
    el,
    [0, -1, 0.8, -0.5, 0.25, 0].map((k) => ({ transform: shift(far * k, 0) })),
    "--m-box",
    "--none",
    1.2,
  );
}
/** It heard you, and stays. */
export function nudge(el: Element) {
  if (read(el, "--m-slide"))
    play(
      el,
      [{ transform: "scale(1)" }, { transform: "scale(1.015)" }, { transform: "scale(1)" }],
      "--m-pop",
      "--none",
    );
}
