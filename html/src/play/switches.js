// switches.js: rocker switch and the other switches and keys.
// ---- Rocker switch
/** It goes over its middle and falls to the other side: quick, and it stops with a small give. */
const TIP = { stiffness: 780, damping: 44 };
const GIVE = { stiffness: 1200, damping: 60 };
/** How far it tips to each side, and how much its two faces are bent towards each other, in degrees. */
const TILT = 15;
const BEND = 8;
/** A face that looks up gets the light, one that looks down lies in the shade. */
const shade = (deg) => clamp(0.2 - (deg / (TILT + BEND)) * 0.2, 0, 0.42).toFixed(3);
part(".pd-rocker", (box) => {
  const input = box.querySelector("input");
  const [rocker, top, low, side] = [
    ".pd-rocker-face",
    ".pd-rocker-top",
    ".pd-rocker-low",
    ".pd-rocker-side",
  ].map((s) => box.querySelector(s));
  const tip = new Spring(input.checked ? 1 : 0, TIP, (at) => {
    const deg = (at * 2 - 1) * TILT;
    rocker.style.transform = `perspective(280px) rotateX(${deg.toFixed(2)}deg)`;
    top.style.opacity = shade(deg - BEND);
    low.style.opacity = shade(deg + BEND);
    // The end that comes out shows its side.
    side.style.transform = `scaleY(${Math.max(0.12, 0.2 + at * 0.8).toFixed(3)})`;
  });
  tip.paint(tip.at, 0);
  input.addEventListener("change", () => {
    feel(input.checked ? "latch" : "release", { at: 0.25 });
    tip.to(input.checked ? 1 : 0, { set: TIP });
  });
  // A form that is reset says nothing to its fields.
  input.form?.addEventListener("reset", () =>
    setTimeout(() => tip.to(input.checked ? 1 : 0, { set: TIP })),
  );
  let from = 0;
  // On the checkbox itself: the part that holds the pointer is the one that gets the click.
  drag(input, {
    start: () => {
      from = tip.target;
      // It gives a little under the finger before it goes over.
      tip.to(from ? 0.8 : 0.2, { set: GIVE });
    },
    move: ({ dy, moved }) => moved && tip.to(clamp(from - dy / 46, 0, 1), { set: GIVE }),
    end: ({ moved }) => {
      if (!moved) return tip.to(from, { set: TIP });
      const to = tip.target > 0.5;
      if (to !== input.checked) input.click();
      else tip.to(to ? 1 : 0, { set: TIP });
    },
  });
});

// ---- What the parts below share
for (const [key, text] of Object.entries({
  working: "Working",
  pressDone: "Done",
  soundOn: "Sound on",
  soundOff: "Turn sound on",
  coverOpen: "The cover is open.",
}))
  words[key] ??= text;
/** A time of the style in milliseconds. 0 when it has none or nothing should move. */
const time = (el, name) =>
  (value(el, name).match(/[\d.]+(ms|s)?/g) ?? [0]).reduce(
    (n, v) => n * Number.parseFloat(v) * (/[\d.]s$/.test(v) ? 1000 : 1),
    1,
  );
/** Something that is another one now comes in where it stands: popped, or only faded. */
const turned = (el, pop) => {
  const duration = time(el, "--m-pop");
  if (!duration) return;
  el.animate(
    [
      { opacity: 0, transform: pop && time(el, "--m-slide") ? "scale(0.6)" : "none" },
      { opacity: 1, transform: "none" },
    ],
    { duration, easing: value(el, "--ease") || "ease-out" },
  );
};
/** A form that is reset says nothing to its fields. */
const onReset = (control, run) => control.form?.addEventListener("reset", () => setTimeout(run));

// ---- Push button, and the press that the hold button shares with it
const isPressKey = (e) => e.key === " " || e.key === "Enter";
/** A spring from 0, up, to 1, down. A short tap still goes all the way. */
const pressing = (button, { rest = () => 0, lean = 1 } = {}) => {
  const [cap, shade, ground] = [".pd-push-cap", ".pd-push-shade", ".pd-push-ground"].map((s) =>
    button.querySelector(s),
  );
  let held = null;
  let side = 0;
  let later = 0;
  const spring = new Spring(rest(), SPRINGS.press, (at) => {
    shade.style.opacity = clamp(at, 0, 1).toFixed(3);
    cap.style.transform = `translate3d(0, calc(var(--depth) * ${(at * 0.86).toFixed(4)}), 0) rotate(${(side * lean * at * 0.7).toFixed(3)}deg)`;
    ground.style.opacity = Math.max(0, 1 - at * 0.6).toFixed(3);
  });
  spring.paint(spring.at, 0);
  const down = (e) => {
    if (off(button) || held || (e && e.button !== 0)) return;
    clearTimeout(later);
    held = { since: performance.now() };
    const r = button.getBoundingClientRect();
    side = e ? ((e.clientX - r.left) / r.width) * 2 - 1 : 0;
    spring.to(1, { set: SPRINGS.press });
    feel("down");
  };
  const up = () => {
    if (!held) return;
    const wait = Math.max(0, 80 - (performance.now() - held.since));
    held = null;
    later = setTimeout(() => {
      spring.to(rest(), { set: SPRINGS.pop });
      feel("up");
    }, wait);
  };
  button.addEventListener("pointerdown", down);
  for (const type of ["pointerup", "pointerleave", "pointercancel", "blur"])
    button.addEventListener(type, up);
  button.addEventListener("keydown", (e) => isPressKey(e) && !e.repeat && down());
  button.addEventListener("keyup", (e) => isPressKey(e) && up());
  return { spring, up, settle: () => held || spring.to(rest(), { set: SPRINGS.pop }) };
};
part(".pd-push:not(.pd-hold)", (button) => {
  const words_ = button.querySelector(".pd-push-words");
  const busy = make("span", "pd-push-busy");
  const done = make("span", "pd-push-done");
  busy.setAttribute("aria-hidden", "true");
  done.setAttribute("aria-hidden", "true");
  busy.append(make("span", "pd-push-wheel"));
  const tick = make("span", "pd-sw-tick");
  tick.append(make("span"));
  done.append(tick);
  words_.append(busy, done);
  const status = make("span", "pd-sr-only");
  status.setAttribute("role", "status");
  button.append(status);
  let state = "idle";
  let tone = button.dataset.tone;
  let back = 0;
  const press = pressing(button, { rest: () => (state === "busy" ? 0.72 : 0) });
  const set = (to) => {
    if (to === state) return;
    if (state !== "done") tone = button.dataset.tone;
    state = to;
    button.dataset.state = to;
    // Done paints the whole button, the side under the cap too.
    button.dataset.tone = to === "done" ? "teal" : tone;
    tick.toggleAttribute("data-on", to === "done");
    if (to === "busy") {
      button.setAttribute("aria-busy", "true");
      button.setAttribute("aria-disabled", "true");
    } else {
      button.removeAttribute("aria-busy");
      button.removeAttribute("aria-disabled");
    }
    status.textContent =
      to === "busy"
        ? (button.dataset.working ?? words.working)
        : to === "done"
          ? (button.dataset.done ?? words.pressDone)
          : "";
    press.settle();
  };
  // Kept from outside: write data-state.
  new MutationObserver(() => set(button.dataset.state || "idle")).observe(button, {
    attributeFilter: ["data-state"],
  });
  if (button.dataset.state) set(button.dataset.state);
  button.addEventListener("click", (e) => {
    if (state === "busy") {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    let work;
    if (!tell(button, "pd:press", { wait: (promise) => (work = promise) })) e.preventDefault();
    if (!work) return;
    clearTimeout(back);
    set("busy");
    work.then(
      () => {
        set("done");
        feel("done");
        back = setTimeout(() => set("idle"), 1500);
      },
      () => set("idle"),
    );
  });
});

// ---- Slide switch
/** How far the cap goes. */
const WAY = 36;
part(".pd-toggle3d", (box) => {
  const input = box.querySelector("input");
  const thumb = box.querySelector(".pd-toggle3d-cap");
  const floor = box.querySelector(".pd-toggle3d-floor");
  const slide = new Spring(input.checked ? 1 : 0, SPRINGS.pop, (at, speed) => {
    // Pushed by its speed it leans on its front edge a little, as a loose cap does.
    const lean = clamp(speed * 0.05, -1, 1) * 2.4;
    thumb.style.transform = `translate3d(${(at * WAY).toFixed(2)}px, 0, 0) rotate(${lean.toFixed(2)}deg)`;
    floor.style.transform = `translate3d(${((at - 1) * 58).toFixed(2)}px, 0, 0)`;
  });
  slide.paint(slide.at, 0);
  const settle = () => slide.to(input.checked ? 1 : 0, { set: SPRINGS.pop });
  input.addEventListener("change", () => {
    feel(input.checked ? "latch" : "release");
    settle();
    tell(input, "pd:change", { checked: input.checked });
  });
  onReset(input, settle);
  let from = 0;
  drag(input, {
    start: () => {
      from = input.checked ? 1 : 0;
    },
    move: ({ dx, moved }) =>
      moved && slide.to(clamp(from + dx / WAY, -0.06, 1.06), { set: SPRINGS.press }),
    end: ({ moved, vx }) => {
      if (!moved) return;
      if (slide.target + vx * 0.0012 > 0.5 !== input.checked) input.click();
      else settle();
    },
  });
});

// ---- A key in a socket, as a checkbox
part(".pd-press", (label) => {
  const input = label.querySelector("input");
  const key = label.querySelector(".pd-press-key");
  const tick = label.querySelector(".pd-sw-tick");
  const rest = () => (input.checked ? 0.6 : 0);
  const spring = new Spring(rest(), SPRINGS.pop, (at) => {
    key.style.transform = `translate3d(0, ${(at * 6).toFixed(2)}px, 0)`;
  });
  spring.paint(spring.at, 0);
  const down = () => !input.disabled && spring.to(1, { set: SPRINGS.press });
  const up = () => spring.to(rest(), { set: SPRINGS.pop });
  const settle = () => {
    tick.toggleAttribute("data-on", input.checked);
    up();
  };
  label.addEventListener("pointerdown", down);
  for (const type of ["pointerup", "pointerleave", "pointercancel"])
    label.addEventListener(type, up);
  input.addEventListener("keydown", (e) => e.key === " " && !e.repeat && down());
  input.addEventListener("keyup", up);
  input.addEventListener("change", () => {
    feel(input.checked ? "key" : "release", { at: input.checked ? 0.5 : 0.7 });
    settle();
    tell(input, "pd:change", { checked: input.checked });
  });
  onReset(input, settle);
  tick.toggleAttribute("data-on", input.checked);
});

// ---- Keys side by side in one slot: radios, or checkboxes
/** How far in a key stays that is caught, of its whole depth. */
const CAUGHT = 0.64;
part(".pd-key-bank", (bank) => {
  const keys = [...bank.querySelectorAll(".pd-key")].map((key) => {
    const input = key.querySelector("input");
    const top = key.querySelector(".pd-key-top");
    const rest = () => (input.checked ? CAUGHT : 0);
    let held = false;
    const spring = new Spring(rest(), SPRINGS.pop, (at) => {
      top.style.transform = `translate3d(0, calc(var(--depth) * ${at.toFixed(4)}), 0)`;
    });
    spring.paint(spring.at, 0);
    const down = () => {
      if (input.disabled || held) return;
      held = true;
      spring.to(1, { set: SPRINGS.press });
    };
    const up = () => {
      if (!held) return;
      held = false;
      spring.to(rest(), { set: SPRINGS.pop });
    };
    key.addEventListener("pointerdown", (e) => e.button === 0 && down());
    for (const type of ["pointerup", "pointerleave", "pointercancel"])
      key.addEventListener(type, up);
    input.addEventListener("keydown", (e) => isPressKey(e) && !e.repeat && down());
    for (const type of ["keyup", "blur"]) input.addEventListener(type, up);
    return { input, settle: () => held || spring.to(rest(), { set: SPRINGS.pop }) };
  });
  const checked = () => keys.filter((k) => k.input.checked).map((k) => k.input.value);
  let now = checked();
  const settle = () => {
    now = checked();
    for (const k of keys) k.settle();
  };
  bank.addEventListener("click", (e) => {
    const { target } = e;
    // The key that is in already cannot be pulled out of a bank of one.
    if (target.type === "radio" && now.includes(target.value)) feel("stop", { loud: 0.7 });
  });
  bank.addEventListener("change", (e) => {
    const at = keys.findIndex((k) => k.input === e.target);
    settle();
    feel(e.target.checked ? "latch" : "release", {
      at: keys.length > 1 ? 0.3 + (at / (keys.length - 1)) * 0.4 : 0.5,
    });
    tell(bank, "pd:change", { value: now });
  });
  if (keys[0]) onReset(keys[0].input, settle);
});

// ---- The key for the sounds
const soundKeys = new Set();
part(".pd-sound-key", (box) => {
  const key = box.querySelector(".pd-push");
  const icon = key.querySelector(".pd-icon");
  const text = key.querySelector(".pd-sound-words");
  const steps = [...box.querySelectorAll('[role="radio"]')];
  let was;
  const paint = () => {
    const now = volume();
    const on = now !== "off";
    const at = VOLUMES.indexOf(now) - 1;
    key.setAttribute("aria-pressed", String(on));
    key.dataset.tone = on ? "teal" : "cream";
    icon.dataset.icon = on ? "volume" : "volume-off";
    say(text, on ? (text.dataset.on ?? words.soundOn) : (text.dataset.off ?? words.soundOff));
    if (was !== undefined && was !== on) {
      turned(icon, true);
      turned(text);
    }
    was = on;
    steps.forEach((s, i) => {
      s.setAttribute("aria-checked", String(i === at));
      s.tabIndex = i === (at < 0 ? 1 : at) ? 0 : -1;
      s.toggleAttribute("data-lit", i <= at);
    });
  };
  soundKeys.add({ box, paint });
  paint();
  key.addEventListener("click", () => {
    const first = volume() === "off";
    toggleSound();
    if (first) feel("latch");
  });
  const pick = (i) => {
    setVolume(VOLUMES[i + 1]);
    feel("latch");
  };
  steps.forEach((s, i) => {
    s.addEventListener("click", () => pick(i));
    s.addEventListener("keydown", (e) => {
      const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      const at = VOLUMES.indexOf(volume()) - 1;
      const next = (at < 0 ? 1 : at) + (by ?? 0);
      if (!by || !steps[next]) return;
      e.preventDefault();
      pick(next);
      steps[next].focus();
    });
  });
});
const paintSoundKeys = () => {
  for (const k of soundKeys)
    if (k.box.isConnected) k.paint();
    else soundKeys.delete(k);
};
on("pd:feel", paintSoundKeys);
addEventListener("storage", paintSoundKeys);

// ---- A button under a hinged cover
const OPEN = 118;
const LIFT = { stiffness: 230, damping: 19 };
const DROP = { stiffness: 420, damping: 24 };
part(".pd-guard", (box) => {
  const [lid, face, inside, shadow, well, status] = [
    ".pd-guard-lid",
    ".pd-guard-face",
    ".pd-guard-inside",
    ".pd-guard-shadow",
    ".pd-guard-well",
    ".pd-guard-said",
  ].map((s) => box.querySelector(s));
  let open = false;
  let shut = 0;
  let said = "";
  const hinge = new Spring(0, LIFT, (deg) => {
    // It cannot go through the plate: it bounces off it.
    const a = Math.abs(deg);
    lid.style.transform = `perspective(620px) rotateX(${a.toFixed(2)}deg)`;
    const back = a > 90;
    face.style.opacity = back ? "0" : "1";
    inside.style.opacity = back ? "1" : "0";
    shadow.style.opacity = Math.max(0, 1 - a / 80).toFixed(3);
    shadow.style.transform = `scaleY(${Math.max(0.05, Math.cos((Math.min(a, 88) * Math.PI) / 180)).toFixed(3)})`;
  });
  const show = () => say(status, said || (open ? (box.dataset.coverOpen ?? words.coverOpen) : ""));
  const turn = (to) => {
    clearTimeout(shut);
    const changed = to !== open;
    open = to;
    box.toggleAttribute("data-open", to);
    lid.setAttribute("aria-expanded", String(to));
    well.inert = !to;
    hinge.to(to ? OPEN : 0, { set: to ? LIFT : DROP });
    show();
    if (!changed) return;
    feel(to ? "latch" : "trip", { at: 0.35 });
    tell(box, "pd:change", { open: to });
  };
  const later = (ms = Number(box.dataset.wait ?? 5000)) => {
    clearTimeout(shut);
    if (open) shut = setTimeout(() => turn(false), ms);
  };
  well.inert = true;
  box.dataset.ready = "";
  box.addEventListener("pointerenter", () => clearTimeout(shut));
  box.addEventListener("pointerleave", () => box.contains(document.activeElement) || later());
  box.addEventListener("focusin", () => clearTimeout(shut));
  box.addEventListener("focusout", (e) => box.contains(e.relatedTarget) || later());
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !open) return;
    e.stopPropagation();
    e.preventDefault();
    lid.focus();
    turn(false);
  });
  lid.addEventListener("click", () => turn(!open));
  drag(lid, {
    disabled: () => open,
    move: ({ dy, moved }) =>
      moved && hinge.to(clamp(-dy * 1.7, 0, OPEN), { set: { stiffness: 900, damping: 45 } }),
    end: ({ moved, vy }) => moved && turn(hinge.target - vy * 0.08 > 48),
  });
  box.addEventListener("pd:press", (e) => {
    let work;
    tell(box, "pd:confirm", { wait: (promise) => (work = promise) });
    const end = () => {
      said = box.dataset.done ?? words.pressDone;
      show();
      later(1500);
    };
    // The key stays down until the work is through, and comes up with a tick.
    const done = work ? work.then(end) : Promise.resolve().then(end);
    e.detail.wait(done);
  });
});

// ---- Hold to confirm
part(".pd-hold", (button) => {
  const bar = button.querySelector(".pd-hold-bar");
  const [label, done, again, tick, status] = [
    ".pd-hold-label",
    ".pd-hold-done",
    ".pd-hold-again",
    ".pd-sw-tick",
    ".pd-hold-said",
  ].map((s) => button.querySelector(s));
  let state = "idle";
  let frame = 0;
  let back = 0;
  // How full it is. While held the clock fills it, let go a spring empties it from wherever it is.
  const level = new Spring(0, { stiffness: 170, damping: 26 }, (at) => {
    bar.style.transform = `translate3d(${((Math.min(at, 1) - 1) * 100).toFixed(2)}%, 0, 0)`;
  });
  const press = pressing(button, { lean: 0.4 });
  const set = (to) => {
    state = to;
    button.dataset.state = to;
    label.setAttribute("aria-hidden", String(to !== "idle"));
    done.setAttribute("aria-hidden", String(to !== "done"));
    tick.toggleAttribute("data-on", to === "done");
    status.textContent = to === "done" ? done.textContent : to === "asked" ? again.textContent : "";
  };
  const finish = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    set("done");
    feel("done");
    const go = tell(button, "pd:confirm");
    // Sent as a key that sends its form, with its name and value.
    if (go && button.type === "submit") button.form?.requestSubmit(button);
    press.up();
    clearTimeout(back);
    back = setTimeout(() => {
      set("idle");
      level.to(0, { now: true });
    }, 1700);
  };
  const start = () => {
    if (off(button) || state === "done" || frame) return;
    level.stop();
    const all = Number(button.dataset.time ?? 1100);
    let last = performance.now();
    let mark = Math.floor(level.at * 5);
    const tickTock = (now) => {
      level.at = Math.max(0, level.at) + Math.max(0, now - last) / all;
      last = now;
      level.paint(level.at, 0);
      const next = Math.floor(level.at * 5);
      if (next !== mark) feel("notch", { at: level.at });
      mark = next;
      if (level.at >= 1) finish();
      else frame = requestAnimationFrame(tickTock);
    };
    frame = requestAnimationFrame(tickTock);
  };
  const stop = () => {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    level.speed = 0;
    level.to(0);
  };
  button.addEventListener("pointerdown", (e) => e.button === 0 && start());
  for (const type of ["pointerup", "pointerleave", "pointercancel", "blur"])
    button.addEventListener(type, stop);
  button.addEventListener("contextmenu", (e) => e.preventDefault());
  button.addEventListener("keydown", (e) => {
    if (!isPressKey(e)) return;
    e.preventDefault();
    if (!e.repeat) start();
  });
  button.addEventListener("keyup", (e) => {
    if (!isPressKey(e)) return;
    e.preventDefault();
    stop();
  });
  // A click alone never sends the form. requestSubmit makes none.
  button.addEventListener("click", (e) => {
    e.preventDefault();
    // `detail` is 0 when no finger and no mouse made the click: a screen reader or a switch.
    if (e.detail !== 0 || state === "done") return;
    if (state === "asked") {
      clearTimeout(back);
      level.to(1);
      finish();
    } else {
      set("asked");
      back = setTimeout(() => set("idle"), 5000);
    }
  });
});

// ---- A bolt on a rail
const HANDLE = 56;
/** Teeth in the rail: it clicks over each of them, faster the faster it is pushed. */
const TEETH = 9;
part(".pd-slide", (box) => {
  const input = box.querySelector("input");
  const [handle, icon, fill, text, tick, status] = [
    ".pd-slide-handle",
    ".pd-slide-handle .pd-icon",
    ".pd-slide-fill",
    ".pd-slide-words",
    ".pd-sw-tick",
    ".pd-slide-said",
  ].map((s) => box.querySelector(s));
  const tones = [box.querySelector(".pd-slide-floor"), handle];
  const tone = handle.dataset.tone;
  const done = box.querySelector(".pd-slide-done").textContent.trim();
  const notYet = input.getAttribute("aria-valuetext");
  let open = false;
  let tooth = 0;
  let back = 0;
  const way = () => Math.max(1, (box.clientWidth || 268) - HANDLE - 10);
  const spring = new Spring(0, SPRINGS.pop, (at) => {
    const x = clamp(at, -0.01, 1.015) * way();
    handle.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    fill.style.transform = `translate3d(calc(-100% + ${(x + HANDLE / 2).toFixed(2)}px), 0, 0)`;
    text.style.opacity = Math.max(0, 1 - at * 1.6).toFixed(3);
    const t = Math.floor(at * TEETH + 0.02);
    if (t !== tooth && at >= 0 && at <= 1) {
      tooth = t;
      if (!calm()) feel("notch", { at: at * 0.8, loud: 0.75 });
    }
  });
  const set = (to) => {
    open = to;
    box.dataset.state = to ? "unlocked" : "locked";
    input.value = to ? "100" : "0";
    input.setAttribute("aria-valuetext", to ? done : notYet);
    icon.dataset.icon = to ? "lock-open" : "lock";
    for (const el of tones) el.dataset.tone = to ? "teal" : tone;
    tick.toggleAttribute("data-on", to);
    status.textContent = to ? done : "";
  };
  const lock = () => {
    clearTimeout(back);
    set(false);
    spring.to(0, { set: SPRINGS.follow });
  };
  const finish = () => {
    set(true);
    spring.to(1, { set: SPRINGS.press });
    feel("lever");
    tell(box, "pd:unlock");
    const after = Number(box.dataset.reset ?? 2200);
    if (after <= 0) return;
    clearTimeout(back);
    back = setTimeout(lock, after);
  };
  box.dataset.ready = "";
  input.value = "0";
  spring.paint(0, 0);
  new ResizeObserver(() => spring.paint(spring.at, 0)).observe(box);
  let from = 0;
  drag(box, {
    disabled: () => input.disabled || open,
    start: () => {
      from = spring.at;
      input.focus({ preventScroll: true, focusVisible: false });
      feel("up", { loud: 0.6 });
    },
    move: ({ dx }) => spring.to(clamp(from + dx / way(), 0, 1), { set: SPRINGS.press }),
    end: ({ vx, moved }) => {
      // Thrown hard enough it gets there by itself.
      if (moved && spring.target + (vx / way()) * 0.16 >= 0.86) finish();
      else spring.to(0, { set: SPRINGS.pop });
    },
  });
  // Taken in hand, it keeps the focus.
  box.addEventListener("mousedown", (e) => e.preventDefault());
  input.addEventListener("keydown", (e) => {
    const by = {
      Enter: 1,
      " ": 1,
      End: 1,
      ArrowRight: 0.25,
      ArrowUp: 0.25,
      ArrowLeft: -0.25,
      ArrowDown: -0.25,
      PageUp: 0.25,
      PageDown: -0.25,
      Home: -1,
    }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    if (input.disabled || open) return;
    const to = clamp(spring.target + by, 0, 1);
    if (to >= 1) return finish();
    input.value = String(Math.round(to * 100));
    spring.to(to, { set: SPRINGS.follow });
  });
  // A screen reader on a phone moves the slider itself.
  input.addEventListener("input", () => {
    if (open) return (input.value = "100");
    if (Number(input.value) >= 100) finish();
    else spring.to(input.value / 100, { set: SPRINGS.follow });
  });
  onReset(input, lock);
});

// ---- A panel of breakers
const THROW = { stiffness: 900, damping: 48 };
const HELD = { stiffness: 1600, damping: 70 };
const LEVER_WAY = 30;
part(".pd-breaker-switch", (box) => {
  const input = box.querySelector("input");
  const lever = box.querySelector(".pd-breaker-lever");
  const row = box.closest("li, .pd-breaker-main");
  const panel = box.closest(".pd-breakers");
  const big = row.classList.contains("pd-breaker-main");
  const note = big ? null : row.querySelector(".pd-breaker-words > small");
  let tripped = row.dataset.tripped !== undefined;
  const rest = () => (tripped ? 0.5 : input.checked ? 1 : 0);
  const go = new Spring(rest(), THROW, (at) => {
    // Thrown over its middle: it stands up there and lies down at both ends.
    const t = at * 2 - 1;
    lever.style.transform = `translate3d(${(at * LEVER_WAY).toFixed(2)}px, ${(-(1 - t * t) * 2.5).toFixed(2)}px, 0) scaleX(${(1 - (1 - t * t) * 0.14).toFixed(3)})`;
  });
  go.paint(go.at, 0);
  const show = () => {
    lever.dataset.tone = big ? "red" : tripped ? "yellow" : "ink";
    if (!note) return;
    const why = row.dataset.tripped;
    const text = tripped
      ? (panel.dataset.stopped ?? "Stopped: %s").replace("%s", () => why)
      : (row.dataset.note ?? "");
    const changed = note.textContent !== text;
    note.textContent = text;
    note.hidden = !text;
    if (text) input.setAttribute("aria-describedby", note.id);
    else input.removeAttribute("aria-describedby");
    if (changed) turned(note);
  };
  const flip = (to) => {
    const was = tripped;
    input.checked = to;
    tripped = false;
    delete row.dataset.tripped;
    // A tripped one has to go back to 0 first. One hand does both, and it is heard twice.
    if (was) go.to(1, { set: THROW, kick: -20 });
    go.to(to ? 1 : 0, { set: THROW });
    feel(to ? (big ? "lever" : "latch") : big ? "trip" : "release", { at: big ? 0.25 : 0.4 });
    show();
    tell(box, "pd:change", { id: row.dataset.id, on: to });
  };
  // Tripped from outside: write data-tripped with the reason on the row.
  if (!big)
    new MutationObserver(() => {
      const now = row.dataset.tripped !== undefined;
      if (now && !tripped) {
        input.checked = false;
        feel("trip");
      }
      if (now === tripped && !now) return;
      tripped = now;
      show();
      go.to(rest(), { set: THROW });
    }).observe(row, { attributeFilter: ["data-tripped"] });
  input.addEventListener("change", () => flip(input.checked));
  onReset(input, () => {
    show();
    go.to(rest(), { set: THROW });
  });
  let from = 0;
  drag(input, {
    start: () => {
      from = go.target;
    },
    move: ({ dx, moved }) => moved && go.to(clamp(from + dx / LEVER_WAY, 0, 1), { set: HELD }),
    end: ({ moved }) => {
      if (!moved) return;
      const to = go.target > 0.5;
      if (to !== input.checked) input.click();
      else if (tripped) flip(to);
      else go.to(rest(), { set: THROW });
    },
  });
});
