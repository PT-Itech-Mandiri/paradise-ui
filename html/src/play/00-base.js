// paradise-play.js: the showpieces and the moving controls. Load it after paradise.js. Like paradise.js it finds its parts by
// their class, also those that come later, and keeps their state in the page.
(() => {
  "use strict";
  if (window.ParadisePlay) return;
  // @libs

  // ---- Small things
  const byId = (id) => (id ? document.getElementById(id) : null);
  const on = (type, run, how) => document.addEventListener(type, run, how);
  const up = (e, what) => (e.target instanceof Element ? e.target.closest(what) : null);
  const tell = (el, type, detail) =>
    el.dispatchEvent(new CustomEvent(type, { bubbles: true, cancelable: true, detail }));
  const off = (el) => el.matches(':disabled, [aria-disabled="true"], [data-disabled]');
  const value = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
  const make = (tag, name, text) => {
    const el = document.createElement(tag);
    if (name) el.className = name;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  let count = 0;
  const idOf = (el) => (el.id ||= `pd-p${++count}`);
  /** Writes only what differs: a watcher would run in circles. */
  const put = (el, name, text) =>
    el.getAttribute(name) === String(text) || el.setAttribute(name, text);
  const say = (el, text) => el.textContent === text || (el.textContent = text);
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  /** The nearest step, without the crumbs of a sum of fractions. */
  const snap = (n, { min, max, step }) =>
    Number(clamp(min + Math.round((n - min) / step) * step, min, max).toFixed(6));
  /** What the keys of a slider do to a value. `undefined` for any other key. */
  const byKey = (key, n, { min, max, step, page = step * 5 }) => {
    const to = {
      ArrowUp: n + step,
      ArrowRight: n + step,
      ArrowDown: n - step,
      ArrowLeft: n - step,
      PageUp: n + page,
      PageDown: n - page,
      Home: min,
      End: max,
    }[key];
    return to === undefined ? undefined : snap(to, { min, max, step });
  };
  /** Every word these parts say. Paradise.words holds them too, to put another language in. */
  const words = window.Paradise?.words ?? {};

  /**
   * A thing that follows the finger. It keeps the pointer when the hand leaves the part, knows the speed at which it is let
   * go, and swallows the click that a browser sends after a real drag. `start` may say `false` to leave it.
   * The drag is { dx, dy, vx, vy, x, y, moved }: the way, the speed in pixels a second, where from the middle.
   */
  const drag = (el, { start, move, end, disabled } = {}) => {
    let held = null;
    let swallow = false;
    const done = (e) => {
      if (!held || held.id !== e.pointerId) return;
      const { d, trail } = held;
      // Held still first, it is let go and not thrown.
      if (e.timeStamp - (trail.at(-1)?.t ?? 0) > 80) d.vx = d.vy = 0;
      held = null;
      swallow = d.moved;
      end?.(d, e);
    };
    el.addEventListener("pointerdown", (e) => {
      swallow = false;
      if (held || e.button !== 0 || off(el) || disabled?.()) return;
      const r = el.getBoundingClientRect();
      const d = {
        dx: 0,
        dy: 0,
        vx: 0,
        vy: 0,
        x: e.clientX - r.left - r.width / 2,
        y: e.clientY - r.top - r.height / 2,
        moved: false,
      };
      if (start?.(d, e) === false) return;
      el.setPointerCapture?.(e.pointerId);
      held = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        trail: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
        d,
      };
    });
    el.addEventListener("pointermove", (e) => {
      if (!held || held.id !== e.pointerId) return;
      const { d, trail } = held;
      d.x += e.clientX - held.x - d.dx;
      d.y += e.clientY - held.y - d.dy;
      d.dx = e.clientX - held.x;
      d.dy = e.clientY - held.y;
      d.moved ||= Math.hypot(d.dx, d.dy) > 4;
      trail.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
      while (trail.length > 2 && e.timeStamp - trail[0].t > 80) trail.shift();
      const from = trail[0];
      const s = (e.timeStamp - from.t) / 1000;
      if (s > 0.004) {
        d.vx = (e.clientX - from.x) / s;
        d.vy = (e.clientY - from.y) / s;
      }
      move?.(d, e);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
      el.addEventListener(type, done);
    el.addEventListener(
      "click",
      (e) => {
        if (!swallow || e.detail === 0) return;
        swallow = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      },
      true,
    );
  };

  // ---- Sounds, off until somebody turns them on. The choice is kept where the React parts keep theirs.
  const KEPT = "paradise-feel";
  let memory = "";
  const kept = () => {
    try {
      return localStorage.getItem(KEPT) ?? memory;
    } catch {
      return memory;
    }
  };
  /** "off", "low", "normal" or "loud". */
  const volume = () => {
    const now = kept().split(",")[0];
    return VOLUMES.includes(now) ? now : "off";
  };
  const setVolume = (to) => {
    const [, before] = kept().split(",");
    const was = volume() === "off" ? before || "normal" : volume();
    memory = to === "off" ? `off,${was}` : to;
    try {
      localStorage.setItem(KEPT, memory);
    } catch {
      // A private window keeps it until it is closed.
    }
    tell(document.documentElement, "pd:feel", volume());
  };
  const toggleSound = () =>
    setVolume(volume() === "off" ? kept().split(",")[1] || "normal" : "off");
  let line;
  const last = new Map();
  let busy = [];
  function hear(kind, how, options) {
    if (typeof AudioContext === "undefined" || navigator.userActivation?.hasBeenActive === false)
      return;
    if (!line) {
      const ctx = new AudioContext({ latencyHint: "interactive" });
      line = { ctx, input: desk(ctx), rest: 0 };
    }
    const { ctx, input } = line;
    if (ctx.state !== "running") void ctx.resume();
    clearTimeout(line.rest);
    line.rest = window.setTimeout(() => void ctx.suspend(), 30_000);
    const now = performance.now();
    busy = busy.filter((t) => now - t < 90);
    if (now - (last.get(kind) ?? 0) < 14 || busy.length > 9) return;
    last.set(kind, now);
    busy.push(now);
    input.gain.setValueAtTime(LEVEL[how], ctx.currentTime);
    sound(ctx, input, kind, ctx.currentTime, options);
  }
  /** What a phone that can, taps back, in milliseconds. */
  const TAP = {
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
  /** `feel("down")` where a control moves, `feel("notch", { at: 0.7 })` where the pitch should follow the value. */
  const feel = (kind, options) => {
    const how = volume();
    if (how !== "off") hear(kind, how, options);
    const tap = TAP[kind];
    if (tap && matchMedia("(pointer: coarse)").matches) navigator.vibrate?.(tap);
  };

  // ---- Parts: `part(selector, setUp)` runs once for each element that matches, now and later
  const PARTS = [];
  const ready = new WeakMap();
  const part = (selector, setUp) => PARTS.push([selector, setUp]);
  const setUp = (from) => {
    for (const [selector, run] of PARTS)
      for (const el of [
        ...(from.matches?.(selector) ? [from] : []),
        ...from.querySelectorAll(selector),
      ]) {
        let done = ready.get(el);
        if (!done) ready.set(el, (done = new Set()));
        if (done.has(run)) continue;
        done.add(run);
        run(el);
      }
  };
  const api = {};

  // @modules

  function start() {
    setUp(document);
    new MutationObserver((all) => {
      for (const m of all)
        for (const n of m.addedNodes) if (n instanceof Element && n.isConnected) setUp(n);
    }).observe(document.documentElement, { subtree: true, childList: true });
  }
  if (document.readyState === "loading") on("DOMContentLoaded", start);
  else start();
  window.ParadisePlay = { volume, setVolume, toggleSound, feel, setUp, ...api };
})();
