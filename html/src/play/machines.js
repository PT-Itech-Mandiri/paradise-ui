// machines.js: the machines. Valve, bolts, pipes, gauge, dials, faders, lever and cord.
Object.assign(words, {
  boltsOf: (n, of) => `${n} of ${of}`,
  flowing: "Flowing",
  gaugeSafe: "Safe",
  gaugeWatch: "Watch",
  gaugeHigh: "High",
  fadersRange: (from, to) => `${from} to ${to}`,
  cordIdle: "Pull and let go",
  cordBusy: "On its way",
});

// ---- What several of them need
const round = (a, b) => ((b - a + 540) % 360) - 180;
const turnBy = (el, deg) => (el.style.transform = `rotate(${deg.toFixed(2)}deg)`);
const send = (el, type) => el.dispatchEvent(new Event(type, { bubbles: true }));
/** The numbers of a range input. */
const rangeOf = (input) => ({
  min: Number(input.min || 0),
  max: Number(input.max || 100),
  step: Number(input.step || 1),
});
/** Puts a value in and says so, if it is another one. */
const give = (input, to) => {
  const next = snap(to, rangeOf(input));
  if (next === Number(input.value)) return false;
  input.value = next;
  send(input, "input");
  return true;
};
/** The keys of a slider, the same in every browser. */
const keys = (input, pages) =>
  input.addEventListener("keydown", (e) => {
    const range = rangeOf(input);
    const to = byKey(e.key, Number(input.value), { ...range, page: range.step * pages });
    if (to === undefined || input.disabled || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (give(input, to)) send(input, "change");
  });
/** A form that is reset says nothing to its fields. */
const onReset = (input, run) => input.form?.addEventListener("reset", () => setTimeout(run));
/** A time of the style, in milliseconds or pixels. 0 where nothing should move. */
const amountOf = (el, name) => {
  const all = value(el, name).match(/[\d.]+(ms|s)?/g);
  return all
    ? all.reduce((n, v) => n * Number.parseFloat(v) * (/[\d.]s$/.test(v) ? 1000 : 1), 1)
    : 0;
};
/** A word or a number that changed in its place comes in: from below or above, or only fading. */
const comeIn = (el, way) => {
  const duration = calm() ? 0 : amountOf(el, "--m-pop");
  if (!duration || !el.animate) return;
  for (const a of el.getAnimations()) a.cancel();
  const from = way ? `translate(0, ${amountOf(el, "--m-slide") * way * 0.45}px)` : "none";
  el.animate(
    [
      { opacity: 0, transform: from },
      { opacity: 1, transform: "none" },
    ],
    { duration, easing: value(el, "--ease") || "ease-out" },
  );
};
const write = (el, text, way) => {
  if (!el || el.textContent === String(text)) return;
  el.textContent = text;
  comeIn(el, way);
};
const watch = (el, names, run) =>
  new MutationObserver(run).observe(el, { attributes: true, attributeFilter: names });

// ---- Ball valve
const TURN = { stiffness: 300, damping: 31 };
const HELD = { stiffness: 1500, damping: 70 };
part(".pd-valve", (box) => {
  const input = box.querySelector("input");
  const lever = box.querySelector(".pd-valve-lever");
  const shadow = box.querySelector(".pd-valve-shadow");
  const flow = box.querySelector(".pd-valve-flow");
  const turn = new Spring(input.checked ? 1 : 0, TURN, (at) => {
    const deg = (-90 + at * 90).toFixed(2);
    lever.style.transform = `rotate(${deg}deg)`;
    shadow.style.transform = `translate(3px, 8px) rotate(${deg}deg)`;
    flow.style.opacity = clamp(at * 1.4 - 0.25, 0, 1).toFixed(3);
  });
  turn.paint(turn.at, 0);
  const follow = () => turn.to(input.checked ? 1 : 0, { set: TURN });
  input.addEventListener("change", () => {
    feel(input.checked ? "release" : "lever", { at: input.checked ? 0.2 : 0.4 });
    follow();
    tell(box, "pd:change", { checked: input.checked });
  });
  onReset(input, follow);
  let last = 0;
  let deg = 0;
  const finger = (d) => (Math.atan2(d.y, d.x + 24) * 180) / Math.PI;
  drag(input, {
    start: (d) => {
      last = finger(d);
      deg = turn.at * 90;
    },
    move: (d) => {
      if (!d.moved) return;
      const now = finger(d);
      deg += round(last, now);
      last = now;
      turn.to(clamp(deg / 90, -0.04, 1.04), { set: HELD });
    },
    end: ({ moved }) => {
      if (!moved) return;
      if (turn.target > 0.5 !== input.checked) input.click();
      else follow();
    },
  });
});

// ---- Bolt ring
const DRIVE = { stiffness: 150, damping: 21 };
part(".pd-bolts", (box) => {
  const number = box.querySelector(".pd-bolts-now");
  const note = box.querySelector(".pd-bolts-note");
  // They stand in the order they are tightened.
  const bolts = [...box.querySelectorAll(".pd-bolt")].map((el) => {
    const head = el.querySelector(".pd-bolt-head");
    const shadow = el.querySelector(".pd-bolt-shadow");
    const mark = el.querySelector(".pd-bolt-mark");
    const turn = new Spring(el.hasAttribute("data-tight") ? 1 : 0, DRIVE, (at) => {
      const high = Math.max(0, 1 - at);
      head.style.transform = `translate(0, ${(-high * 6).toFixed(2)}px) rotate(${(at * 180).toFixed(1)}deg)`;
      shadow.style.transform = `translate(${(high * 4).toFixed(2)}px, ${(1.5 + high * 6).toFixed(2)}px)`;
      mark.style.opacity = clamp(at * 5 - 4, 0, 1).toFixed(2);
    });
    return { el, turn, later: 0 };
  });
  const label = box.getAttribute("aria-label");
  const now = () => Number(box.getAttribute("aria-valuenow"));
  const max = () => Number(box.getAttribute("aria-valuemax"));
  const noteFor = (n) => (n >= max() ? (box.dataset.done ?? "") : label);
  let before = now();
  const show = () => {
    const n = now();
    put(box, "aria-valuetext", words.boltsOf(n, max()));
    write(number, n, n < before ? -1 : 1);
    write(note, noteFor(n), 0);
    bolts.forEach((bolt, step) => {
      clearTimeout(bolt.later);
      const tight = step < n;
      bolt.later = setTimeout(
        () => {
          bolt.el.toggleAttribute("data-tight", tight);
          bolt.turn.to(tight ? 1 : 0);
        },
        Math.max(0, step - before) * 110,
      );
    });
    if (n > before) feel(n >= max() ? "done" : "bolt");
    before = n;
  };
  put(box, "aria-valuetext", words.boltsOf(before, max()));
  watch(box, ["aria-valuenow"], () => now() !== before && show());
});

// ---- Pipe frame: drawn from the size it has
const R = 13;
const PAD = 10;
const BEND = 44;
/** Where the joints of a side sit: one at each bend, and more between them when the side is long. */
const joints = (length, every = 420) => {
  const [a, b] = [PAD + R + BEND + 9, length - PAD - R - BEND - 9];
  if (b - a < 60) return b > a ? [(a + b) / 2] : [];
  const parts = Math.max(1, Math.round((b - a) / every));
  return Array.from({ length: parts + 1 }, (_, i) => a + ((b - a) * i) / parts);
};
const joint = (x, y, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(1 ${turn ? -1 : 1})">${[-10.5, 10.5]
    .map(
      (s) =>
        `<g class="pd-pipe-nut"><rect x="${s - 2.5}" y="-17" width="5" height="7" rx="1.6"/><rect x="${s - 2.5}" y="10" width="5" height="7" rx="1.6"/></g>`,
    )
    .join("")}${[-8.6, 1.1]
    .map(
      (left) =>
        `<rect class="pd-pipe-joint" x="${left}" y="-20" width="7.5" height="40" rx="2.6"/><path class="pd-pipe-jointshade" d="M${left} 7h7.5v10.4a2.6 2.6 0 0 1 -2.6 2.6h-2.3a2.6 2.6 0 0 1 -2.6 -2.6z"/>`,
    )
    .join("")}<rect class="pd-pipe-nut" x="-1.1" y="-17" width="2.2" height="34"/></g>`;
part(".pd-pipe-frame", (box) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "pd-pipe-run");
  svg.setAttribute("aria-hidden", "true");
  const id = `pd-pipe${++count}`;
  let drawn = "";
  const draw = () => {
    const [w, h] = [box.offsetWidth, box.offsetHeight];
    if (!w || drawn === `${w} ${h}`) return;
    drawn = `${w} ${h}`;
    const at = PAD + R;
    const [x, y, wide, tall, r] = [at, at, w - at * 2, h - at * 2, BEND];
    const run = `M${x + r} ${y}H${x + wide - r}A${r} ${r} 0 0 1 ${x + wide} ${y + r}V${y + tall - r}A${r} ${r} 0 0 1 ${x + wide - r} ${y + tall}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + tall - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    svg.setAttribute("width", w);
    svg.setAttribute("height", h + 8);
    svg.innerHTML = `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><path d="${run}" fill="none" stroke="#fff" stroke-width="${R * 2}"/></mask></defs><path d="${run}" transform="translate(2 9)" fill="none" stroke="#2c1e52" stroke-width="${R * 2}" opacity="0.2"/><path class="pd-pipe-base" d="${run}" fill="none" stroke-width="${R * 2}"/><g mask="url(#${id})" fill="none"><path class="pd-pipe-shade" d="${run}" transform="translate(9 9)" stroke-width="10"/></g>${joints(
      w,
    )
      .map((jx) => joint(jx, at) + joint(jx, h - at))
      .join("")}${joints(h, 340)
      .slice(1, -1)
      .map((jy) => joint(at, jy, 90) + joint(w - at, jy, 90))
      .join("")}`;
    if (!svg.isConnected) box.append(svg);
    box.dataset.drawn = "";
  };
  draw();
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(box);
});

// ---- Pipe progress
part(".pd-pipe-progress", (box) => {
  const bar = box.querySelector('[role="progressbar"]');
  const fill = box.querySelector(".pd-pipe-fill");
  const readout = box.querySelector(".pd-pipe-readout");
  const known = () => bar.hasAttribute("aria-valuenow");
  const ratio = () =>
    clamp(
      Number(bar.getAttribute("aria-valuenow")) / Number(bar.getAttribute("aria-valuemax") || 100),
      0,
      1,
    ) || 0;
  const move = new Spring(ratio(), { stiffness: 260, damping: 28 }, (at) => {
    if (known()) fill.style.transform = `translate3d(${((at - 1) * 100).toFixed(2)}%, 0, 0)`;
  });
  const show = () => {
    box.toggleAttribute("data-calm", calm());
    if (!known()) {
      move.stop();
      move.at = 0;
      fill.style.transform = "";
    }
    const unit = box.dataset.unit ?? "%";
    const now = bar.getAttribute("aria-valuenow");
    const text = !known()
      ? words.flowing
      : unit === "%"
        ? `${Math.round(ratio() * 100)}%`
        : `${now} ${unit}`;
    put(bar, "aria-valuetext", text);
    if (readout) say(readout, text);
    if (known()) move.to(ratio());
  };
  show();
  watch(bar, ["aria-valuenow", "aria-valuemax"], show);
});

// ---- Pressure gauge
const START = -135;
const SWEEP = 270;
part(".pd-gauge", (box) => {
  const needle = box.querySelector(".pd-gauge-needle");
  const out = box.querySelector(".pd-gauge-value");
  const input = box.querySelector("input");
  const source = () =>
    input
      ? { ...rangeOf(input), now: Number(input.value) }
      : {
          min: Number(box.getAttribute("aria-valuemin")),
          max: Number(box.getAttribute("aria-valuemax")),
          step: Number(box.dataset.step || 1),
          now: Number(box.getAttribute("aria-valuenow")),
        };
  const ratio = () => {
    const { min, max, now } = source();
    return clamp((now - min) / (max - min || 1), 0, 1);
  };
  const angle = () => START + ratio() * SWEEP;
  const turn = new Spring(angle(), SPRINGS.pop, (deg) => turnBy(needle, deg));
  turn.paint(turn.at, 0);
  const show = () => {
    const { step, now } = source();
    const unit = box.dataset.unit ?? "";
    const r = ratio();
    const status = r >= 0.85 ? words.gaugeHigh : r >= 0.6 ? words.gaugeWatch : words.gaugeSafe;
    put(input ?? box, "aria-valuetext", `${now} ${unit}, ${status}`);
    say(out, `${now.toFixed(step < 1 ? 1 : 0)} ${unit}`);
    turn.to(angle(), { set: SPRINGS.pop });
  };
  show();
  if (!input) return watch(box, ["aria-valuenow"], show);
  let last = input.value;
  input.addEventListener("input", () => {
    if (input.value === last) return;
    last = input.value;
    feel("notch", { at: ratio(), loud: 0.8 });
    show();
    tell(box, "pd:change", { value: Number(input.value) });
  });
  onReset(input, () => {
    last = input.value;
    show();
  });
  keys(input, 4);
  const point = (d) => {
    let deg = (Math.atan2(d.y, d.x) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    const { min, max } = rangeOf(input);
    give(input, min + ((clamp(deg, START, START + SWEEP) - START) / SWEEP) * (max - min));
  };
  let from = "";
  drag(box, {
    disabled: () => input.disabled,
    start: (d, e) => {
      e.preventDefault();
      input.focus({ preventScroll: true, focusVisible: false });
      from = input.value;
      point(d);
    },
    move: point,
    end: () => input.value !== from && send(input, "change"),
  });
});

// ---- Ratchet dial
part(".pd-dial", (box) => {
  const input = box.querySelector("input");
  const turning = box.querySelectorAll(".pd-dial-turn");
  const out = box.querySelector(".pd-dial-value");
  const ticks = box.querySelectorAll(".pd-dial-tick");
  const angle = (v = Number(input.value)) => {
    const { min, max } = rangeOf(input);
    return ((v - min) / (max - min || 1)) * SWEEP - SWEEP / 2;
  };
  const spring = new Spring(angle(), { stiffness: 900, damping: 48 }, (at) => {
    for (const el of turning) turnBy(el, at);
  });
  spring.paint(spring.at, 0);
  let sum = null;
  const show = () => {
    const { min, step } = rangeOf(input);
    const now = Number(input.value);
    say(out, String(now));
    const unit = box.dataset.unit;
    if (unit) put(input, "aria-valuetext", `${now} ${unit}`);
    ticks.forEach((t, i) => t.toggleAttribute("data-on", min + i * step <= now + 1e-6));
    if (sum === null) spring.to(angle());
  };
  show();
  let last = input.value;
  input.addEventListener("input", () => {
    if (input.value === last) return;
    last = input.value;
    const { min, max } = rangeOf(input);
    const now = Number(input.value);
    feel(now === min || now === max ? "stop" : "notch", { at: (now - min) / (max - min || 1) });
    show();
    tell(box, "pd:change", { value: now });
  });
  onReset(input, () => {
    last = input.value;
    show();
  });
  keys(input, 3);
  let was = 0;
  let from = "";
  const point = (d) => (Math.atan2(d.y, d.x) * 180) / Math.PI;
  drag(box, {
    disabled: () => input.disabled,
    start: (d, e) => {
      e.preventDefault();
      input.focus({ preventScroll: true, focusVisible: false });
      from = input.value;
      was = point(d);
      sum = angle();
    },
    move: (d) => {
      const { min, max, step } = rangeOf(input);
      const one = SWEEP / Math.round((max - min) / step);
      const now = point(d);
      sum = clamp(sum + round(was, now), -SWEEP / 2 - one * 0.6, SWEEP / 2 + one * 0.6);
      was = now;
      give(input, ((sum + SWEEP / 2) / SWEEP) * (max - min) + min);
      spring.to(angle() + (sum - angle()) * 0.34);
    },
    end: () => {
      sum = null;
      spring.to(angle());
      if (input.value !== from) send(input, "change");
    },
  });
});

// ---- Rotary knob
const KNOB = 280;
const COAST = { stiffness: 120, damping: 20 };
const SPIN = { stiffness: 700, damping: 40 };
part(".pd-knob", (box) => {
  const input = box.querySelector("input");
  const face = box.querySelector(".pd-knob-face");
  const turning = box.querySelectorAll(".pd-knob-turn");
  const out = box.querySelector(".pd-knob-value");
  const ticks = box.querySelectorAll(".pd-knob-tick");
  const angle = (v = Number(input.value)) => {
    const { min, max } = rangeOf(input);
    return ((v - min) / (max - min || 1)) * KNOB - KNOB / 2;
  };
  const spring = new Spring(angle(), SPIN, (deg) => {
    for (const el of turning) turnBy(el, deg);
  });
  spring.paint(spring.at, 0);
  let held = null;
  const show = () => {
    const { min, max } = rangeOf(input);
    const now = Number(input.value);
    const text = (box.dataset.format ?? "{n}").replace("{n}", String(now));
    say(out, text);
    put(input, "aria-valuetext", text);
    ticks.forEach((t, i) =>
      t.toggleAttribute("data-on", min + ((max - min) * i) / (ticks.length - 1) <= now + 1e-6),
    );
    if (!held) spring.to(angle(), { set: SPIN });
  };
  show();
  let last = input.value;
  input.addEventListener("input", () => {
    if (input.value === last) return;
    last = input.value;
    const { min, max } = rangeOf(input);
    const now = Number(input.value);
    feel(now === min || now === max ? "stop" : "notch", {
      at: (now - min) / (max - min || 1),
      loud: 0.85,
    });
    show();
    tell(box, "pd:change", { value: now });
  });
  onReset(input, () => {
    last = input.value;
    show();
  });
  keys(input, 5);
  const valueAt = (deg) => {
    const { min, max } = rangeOf(input);
    return ((deg + KNOB / 2) / KNOB) * (max - min) + min;
  };
  const finger = (d) => (Math.atan2(d.y, d.x) * 180) / Math.PI;
  let from = "";
  drag(face, {
    disabled: () => input.disabled,
    start: (d, e) => {
      e.preventDefault();
      input.focus({ preventScroll: true, focusVisible: false });
      from = input.value;
      held = { last: finger(d), deg: angle(), t: e.timeStamp, speed: 0 };
    },
    move: (d, e) => {
      const now = finger(d);
      const by = round(held.last, now);
      const s = Math.max(0.001, (e.timeStamp - held.t) / 1000);
      held.speed = held.speed * 0.6 + (by / s) * 0.4;
      held.last = now;
      held.t = e.timeStamp;
      held.deg += by;
      const end = KNOB / 2;
      // Past the end it goes on, ever harder, by a few degrees.
      const over = Math.max(0, Math.abs(held.deg) - end);
      const shown =
        Math.sign(held.deg) * (Math.min(Math.abs(held.deg), end) + 7 * (1 - Math.exp(-over / 30)));
      give(input, valueAt(held.deg));
      spring.to(shown, { set: { stiffness: 2000, damping: 80 } });
    },
    end: () => {
      const h = held;
      held = null;
      if (h && Math.abs(h.speed) > 220) {
        give(input, valueAt(h.deg + h.speed * 0.11));
        spring.to(angle(), { set: COAST });
      } else spring.to(angle(), { set: SPIN });
      if (input.value !== from) send(input, "change");
    },
  });
});

// ---- Range faders: two range inputs in one slot, which push each other along
const CAP = 34;
part(".pd-faders", (box) => {
  const inputs = [...box.querySelectorAll('input[type="range"]')];
  const control = box.querySelector(".pd-faders-control");
  const band = box.querySelector(".pd-faders-band");
  const out = box.querySelector(".pd-faders-out");
  const bars = box.querySelectorAll(".pd-faders-counts > span");
  const share = (n) => {
    const { min, max } = rangeOf(inputs[0]);
    return (n - min) / (max - min || 1);
  };
  const ends = inputs.map((i) => share(Number(i.value)));
  const draw = () => {
    band.style.transform = `translate3d(${(ends[0] * 100).toFixed(3)}%, 0, 0) scaleX(${Math.max(0, ends[1] - ends[0]).toFixed(4)})`;
  };
  const caps = [...box.querySelectorAll(".pd-faders-run")].map((rail, i) => {
    const body = rail.firstElementChild;
    const now = { lean: 0, in: 0 };
    const paint = () => {
      body.style.transform = `translate3d(0, ${(now.in * 3).toFixed(2)}px, 0) rotate(${now.lean.toFixed(2)}deg)`;
    };
    const place = new Spring(ends[i], SPRINGS.follow, (at, speed) => {
      rail.style.transform = `translate3d(${(at * 100).toFixed(3)}%, 0, 0)`;
      now.lean = clamp(speed * 2.2, -6, 6);
      paint();
      ends[i] = at;
      draw();
    });
    const press = new Spring(0, SPRINGS.press, (at) => {
      now.in = at;
      paint();
    });
    place.paint(place.at, 0);
    return { place, press };
  });
  const format = (n) =>
    (box.dataset.format ?? "{n}").replace(
      "{n}",
      n.toLocaleString(document.documentElement.lang || "en", { maximumFractionDigits: 6 }),
    );
  const show = () => {
    const [a, b] = inputs.map((i) => Number(i.value));
    say(out, words.fadersRange(format(a), format(b)));
    inputs.forEach((input, i) => {
      put(input, "aria-valuetext", format(Number(input.value)));
      caps[i].place.to(share(Number(input.value)));
    });
    const { min, step } = rangeOf(inputs[0]);
    bars.forEach((bar, i) => {
      const v = min + i * step;
      bar.toggleAttribute("data-in", v >= a && v <= b);
    });
  };
  show();
  let before = inputs.map((i) => i.value).join();
  inputs.forEach((input, i) => {
    input.addEventListener("input", () => {
      // They cannot pass each other: one pushes the other along.
      const other = inputs[1 - i];
      const mine = Number(input.value);
      if (i ? mine < Number(other.value) : mine > Number(other.value)) other.value = input.value;
      const now = inputs.map((x) => x.value);
      if (now.join() === before) return;
      before = now.join();
      feel(now[0] === now[1] ? "stop" : "notch", { at: share(mine), loud: 0.85 });
      show();
      tell(box, "pd:change", { value: now.map(Number) });
    });
    input.addEventListener("keydown", (e) => {
      const range = rangeOf(input);
      const page = Math.max(range.step, (range.max - range.min) / 10);
      const arrow = e.shiftKey && e.key.startsWith("Arrow");
      const key = arrow ? (/Up|Right/.test(e.key) ? "PageUp" : "PageDown") : e.key;
      const to = byKey(key, Number(input.value), { ...range, page });
      if (to === undefined || input.disabled || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (give(input, to)) send(input, "change");
    });
    onReset(input, () => {
      before = inputs.map((x) => x.value).join();
      show();
    });
  });
  let held = -1;
  let was = "";
  const press = (i, down) =>
    caps[i].press.to(down ? 1 : 0, { set: down ? SPRINGS.press : SPRINGS.pop });
  const point = (d) => {
    const { min, max } = rangeOf(inputs[0]);
    const wide = control.clientWidth;
    const at = clamp((d.x + wide / 2 - CAP / 2) / (wide - CAP), 0, 1);
    return min + at * (max - min);
  };
  drag(control, {
    disabled: () => inputs[0].disabled,
    start: (d, e) => {
      e.preventDefault();
      const to = point(d);
      const [a, b] = inputs.map((i) => Number(i.value));
      held = Math.abs(to - a) < Math.abs(to - b) || (a === b && to < a) ? 0 : 1;
      was = inputs.map((i) => i.value).join();
      inputs[held].focus({ preventScroll: true, focusVisible: false });
      press(held, true);
      give(inputs[held], to);
    },
    move: (d) => give(inputs[held], point(d)),
    end: () => {
      press(held, false);
      held = -1;
      if (inputs.map((i) => i.value).join() !== was) for (const i of inputs) send(i, "change");
    },
  });
});

// ---- Throttle lever: a group of radios with a lever on it
const FALL = { stiffness: 520, damping: 40 };
const REACH = 66;
const ROOT = 40;
part(".pd-throttle", (box) => {
  const radios = [...box.querySelectorAll('input[type="radio"]')];
  const plate = box.querySelector(".pd-throttle-plate");
  const grip = box.querySelector(".pd-throttle-grip");
  const arm = box.querySelector(".pd-throttle-arm");
  const shadow = box.querySelector(".pd-throttle-shadow");
  const last = radios.length - 1;
  const index = () =>
    Math.max(
      0,
      radios.findIndex((r) => r.checked),
    );
  const share = () => (last ? index() / last : 0);
  const lever = new Spring(share(), FALL, (x) => {
    // From -1 to 1, and what an arm on an axle makes of it: least lift at the ends.
    const t = x * 2 - 1;
    const lift = Math.sqrt(Math.max(0, 1 - (t * 0.72) ** 2));
    const [far, near] = [-t * REACH, -t * ROOT];
    grip.style.transform = `translate3d(0, ${(far - lift * 5).toFixed(2)}px, 0) scale(${(0.95 + lift * 0.05).toFixed(4)})`;
    shadow.style.transform = `translate3d(0, ${(far + lift * 7).toFixed(2)}px, 0)`;
    arm.style.transform = `translate3d(0, ${near.toFixed(2)}px, 0) scaleY(${((far - lift * 5 - near) / 40).toFixed(4)})`;
  });
  lever.paint(lever.at, 0);
  const follow = () => lever.to(share(), { set: FALL });
  const go = (i) => {
    const radio = radios[clamp(i, 0, last)];
    if (!radio || radio.checked || radio.disabled) return;
    radio.checked = true;
    send(radio, "input");
    send(radio, "change");
  };
  for (const radio of radios) {
    radio.addEventListener("change", () => {
      const n = index();
      feel(n === 0 || n === last ? "lever" : "latch", { at: last ? n / last : 0.5 });
      follow();
      tell(box, "pd:change", { value: radio.value });
    });
    // Up is higher, as the lever goes, which is the other way round from a list of radios.
    radio.addEventListener("keydown", (e) => {
      const to = byKey(e.key, index(), { min: 0, max: last, step: 1, page: last });
      if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      go(to);
      radios[index()].focus();
    });
    onReset(radio, follow);
  }
  let from = 0;
  drag(plate, {
    disabled: () => radios[0].matches(":disabled"),
    start: (d, e) => {
      e.preventDefault();
      // Taken by the grip it follows from there. Touched anywhere else on the plate it comes over.
      const half = plate.clientHeight / 2;
      const touched = clamp(0.5 - d.y / (REACH * 2), 0, 1);
      from = Math.abs(touched - lever.at) < 26 / half ? lever.at : touched;
      if (from === touched) go(Math.round(touched * last));
      radios[index()].focus({ preventScroll: true, focusVisible: false });
    },
    move: ({ dy }) => {
      const raw = clamp(from - dy / (REACH * 2), 0, 1);
      const n = Math.round(raw * last);
      go(n);
      // The notch holds it: it follows the finger only a third of the way until it jumps to the next.
      lever.to(n / last + (raw - n / last) * 0.45, { set: { stiffness: 1300, damping: 62 } });
    },
    end: ({ vy, moved }) => {
      if (moved && Math.abs(vy) > 900) go(vy < 0 ? last : 0);
      radios[index()].focus({ preventScroll: true, focusVisible: false });
      follow();
    },
  });
});

// ---- Pull cord
const LONG = 62;
const TRIP = 34;
const SNAP = { stiffness: 420, damping: 32 };
const SWING = { stiffness: 70, damping: 3.2 };
part(".pd-cord", (box) => {
  const key = box.querySelector(".pd-cord-key");
  const rope = box.querySelector(".pd-cord-rope");
  const line = box.querySelector(".pd-cord-line");
  const bead = box.querySelector(".pd-cord-bead");
  const wheel = box.querySelector(".pd-cord-wheel");
  const note = box.querySelector(".pd-cord-note");
  const status = box.querySelector('[role="status"]');
  const busy = () => key.getAttribute("aria-busy") === "true";
  const idle = note.textContent.trim() || words.cordIdle;
  const pull = new Spring(0, SNAP, (at) => {
    line.style.transform = `scaleY(${((LONG + at) / LONG).toFixed(4)})`;
    bead.style.transform = `translate3d(0, ${at.toFixed(2)}px, 0)`;
    wheel.style.transform = `rotate(${(at * 4).toFixed(1)}deg)`;
  });
  const swing = new Spring(0, SWING, (at) => {
    rope.style.transform = `rotate(${at.toFixed(3)}deg)`;
  });
  // Busy is what the button says: the script sets it, and so may the page.
  const show = () => {
    put(key, "aria-disabled", busy());
    write(note, busy() ? words.cordBusy : idle, 0);
    say(status, busy() ? words.cordBusy : "");
  };
  if (busy()) show();
  watch(key, ["aria-busy"], show);
  let tripped = false;
  const trip = (now) => {
    if (now === tripped) return;
    tripped = now;
    feel(now ? "latch" : "release", { at: 0.55 });
  };
  const call = () => {
    const work = [];
    tell(box, "pd:pull", { wait: (promise) => work.push(promise) });
    if (key.type === "submit") key.form?.requestSubmit(key);
    if (!work.length) return;
    key.setAttribute("aria-busy", "true");
    Promise.all(work)
      .then(
        () => feel("done"),
        () => feel("deny"),
      )
      .finally(() => key.removeAttribute("aria-busy"));
  };
  let waiting = false;
  drag(key, {
    disabled: () => key.disabled || busy() || waiting,
    move: ({ dx, dy, moved }) => {
      if (!moved) return;
      const far = Math.max(-6, dy);
      // Light until the switch, stiff behind it.
      const at = far < TRIP ? far : TRIP + (1 - Math.exp(-(far - TRIP) / 40)) * 14;
      pull.to(at, { set: HELD });
      swing.to(clamp((Math.atan2(-dx, LONG + at) * 180) / Math.PI, -24, 24), {
        set: { stiffness: 900, damping: 60 },
      });
      trip(at >= TRIP - 1);
    },
    end: ({ moved }) => {
      if (!moved) return;
      const go = tripped;
      trip(false);
      pull.to(0, { set: SNAP });
      swing.to(0, { set: SWING });
      if (go) call();
    },
  });
  key.addEventListener("click", (e) => {
    e.preventDefault();
    if (key.disabled || busy() || waiting) return;
    waiting = true;
    trip(true);
    pull.to(TRIP + 3, { set: { stiffness: 700, damping: 40 } });
    setTimeout(() => {
      waiting = false;
      trip(false);
      pull.to(0, { set: SNAP });
      swing.to(0, { kick: 34, set: SWING });
      call();
    }, 170);
  });
});
