// Number field, code field, slider and toggles. build.ts puts this inside the core's closure.
Object.assign(words, { character: (n, of) => `Character ${n} of ${of}` });
const num = (text, other) => (text === "" || Number.isNaN(Number(text)) ? other : Number(text));
const changed = (el, ...types) => {
  for (const type of types) el.dispatchEvent(new Event(type, { bubbles: true }));
};

// ---- Number field: the arrows go by one step, with Shift by ten, with Alt by a tenth
const inputOf = (box) => box.querySelector(".pd-number-input");
const stepOf = (input) => num(input.closest(".pd-number-field").dataset.step ?? "", 1);
const bounds = (input) => [num(input.min, -Infinity), num(input.max, Infinity)];
const places = (n) => (String(n).split(".")[1] ?? "").length;
const clamp = (n, [min, max]) => Math.max(min, Math.min(max, n));
function ends(box) {
  const input = inputOf(box);
  if (!input) return;
  const [min, max] = bounds(input);
  const at = num(input.value, null);
  for (const b of box.querySelectorAll(".pd-number-step")) {
    const back = Number(b.dataset.step) < 0;
    const end = at !== null && (back ? at <= min : at >= max);
    b.toggleAttribute("disabled", input.disabled || input.readOnly || end);
  }
}
const wheeled = new WeakSet();
function setNumber(box) {
  const input = inputOf(box);
  if (!input) return;
  // As in a text field any number may be typed; the step is only what the arrows and buttons add.
  if (input.step !== "any") {
    box.dataset.step = input.step || "1";
    input.step = "any";
  }
  if (!wheeled.has(input)) {
    wheeled.add(input);
    // A wheel over the field with the focus would change the number on the way past.
    input.addEventListener("wheel", (e) => document.activeElement === input && e.preventDefault(), {
      passive: false,
    });
  }
  ends(box);
}
function write(input, n) {
  if (input.value === String(n)) return false;
  input.value = String(n);
  changed(input, "input");
  return true;
}
function move(input, by) {
  if (input.disabled || input.readOnly) return false;
  const at = num(input.value, null);
  const next = at === null ? 0 : Number((at + by).toFixed(Math.max(places(at), places(by))));
  return write(input, clamp(next, bounds(input)));
}
let held = null;
const release = () => {
  if (!held) return;
  clearTimeout(held.wait);
  clearInterval(held.again);
  if (held.moved) changed(held.input, "change");
  held = null;
};
const press = (b) => {
  const input = inputOf(b.closest(".pd-number-field"));
  const go = () => {
    if (b.disabled) return release();
    if (move(input, stepOf(input) * Number(b.dataset.step)) && held) held.moved = true;
  };
  return { input, go };
};
on("pointerdown", (e) => {
  const b = up(e, ".pd-number-step");
  if (!b || b.disabled || e.button !== 0) return;
  e.preventDefault();
  const { input, go } = press(b);
  if (e.pointerType === "mouse") input.focus({ preventScroll: true });
  release();
  held = { b, input, moved: false };
  go();
  if (held) held.wait = setTimeout(() => (held.again = setInterval(go, 60)), 400);
});
on("pointerup", release);
on("pointercancel", release);
on(
  "pointerout",
  (e) =>
    held && up(e, ".pd-number-step") === held.b && !held.b.contains(e.relatedTarget) && release(),
);
// A press without a pointer: a screen reader, or Enter.
on("click", (e) => {
  const b = up(e, ".pd-number-step");
  if (!b || e.detail) return;
  const { input } = press(b);
  if (move(input, stepOf(input) * Number(b.dataset.step))) changed(input, "change");
});
on("keydown", (e) => {
  const input = up(e, ".pd-number-input");
  if (!input || e.ctrlKey || e.metaKey) return;
  const [min, max] = bounds(input);
  const way = { ArrowUp: 1, ArrowDown: -1 }[e.key];
  const end = { Home: min, End: max }[e.key];
  if (way) {
    e.preventDefault();
    const size = e.shiftKey ? 10 : e.altKey ? 0.1 : stepOf(input);
    if (move(input, way * size)) changed(input, "change");
  } else if (Number.isFinite(end) && !input.readOnly) {
    e.preventDefault();
    if (write(input, end)) changed(input, "change");
  }
});
// What was typed stays between the ends. Before anyone else reads it.
on(
  "change",
  (e) => {
    const input = up(e, ".pd-number-input");
    if (!input || input.value === "") return;
    const next = clamp(Number(input.value), bounds(input));
    if (next !== Number(input.value)) write(input, next);
  },
  true,
);
on("input", (e) => {
  const box = up(e, ".pd-number-field");
  if (box) ends(box);
});

// ---- Code field: one input holds the code, a box for every character stands for it
const BARRED = { numeric: /[^0-9]/g, alphanumeric: /[^a-z0-9]/gi, alpha: /[^a-z]/gi, text: /\s/g };
const boxesOf = (otp) => [...otp.querySelectorAll(".pd-otp-box")];
const realOf = (otp) => otp.querySelector(".pd-otp-value");
const clean = (otp, text) => text.replace(BARRED[otp.dataset.type] ?? BARRED.numeric, "");
function draw(otp) {
  const text = realOf(otp).value;
  const all = boxesOf(otp);
  const at = all.indexOf(document.activeElement);
  const stop = at < 0 ? Math.min(text.length, all.length - 1) : at;
  all.forEach((box, i) => {
    if (box.value !== (text[i] ?? "")) box.value = text[i] ?? "";
    // One stop for Tab: the box that is next to be filled, or the one with the focus.
    box.tabIndex = i === stop ? 0 : -1;
  });
}
function build(otp, real, room) {
  const n = real.maxLength > 0 ? real.maxLength : 6;
  const split = Number(otp.dataset.split) || 0;
  for (let i = 0; i < n; i++) {
    if (split && i && i % split === 0) {
      const line = make("span", "pd-otp-line");
      line.role = "separator";
      room.append(line);
    }
    const box = make("input", "pd-input pd-otp-box");
    Object.assign(box, {
      type: "text",
      inputMode: real.inputMode || "numeric",
      autocomplete: i ? "off" : real.getAttribute("autocomplete") || "one-time-code",
      spellcheck: false,
      enterKeyHint: i === n - 1 ? "done" : "next",
    });
    // Only the first takes a whole code: that is where the phone writes it.
    box.maxLength = i ? 1 : n;
    if (i) box.setAttribute("aria-label", words.character(i + 1, n));
    else if (real.ariaLabel) box.setAttribute("aria-label", real.ariaLabel);
    room.append(box);
  }
}
function setOtp(otp) {
  const real = realOf(otp);
  const room = otp.querySelector(".pd-otp-boxes");
  if (!real || !room) return;
  if (!room.firstElementChild) build(otp, real, room);
  give(otp, "role", "group");
  const all = boxesOf(otp);
  const first = all[0];
  // What names and describes the code goes to the first box, which is the one a reader comes to.
  for (const name of ["id", "aria-describedby"]) {
    if (!real.hasAttribute(name)) continue;
    first.setAttribute(name, real.getAttribute(name));
    real.removeAttribute(name);
  }
  if (real.hasAttribute("aria-invalid")) {
    for (const box of all) put(box, "aria-invalid", real.getAttribute("aria-invalid"));
    real.removeAttribute("aria-invalid");
  }
  // A hidden input that is required would stop the form without a word.
  if (real.required) {
    otp.dataset.required = "";
    real.required = false;
  }
  for (const box of all) {
    box.toggleAttribute("disabled", real.disabled);
    box.toggleAttribute("readonly", real.readOnly);
    box.toggleAttribute("required", "required" in otp.dataset);
  }
  draw(otp);
}
const boxAt = (otp, i) => {
  const all = boxesOf(otp);
  const box = all[Math.max(0, Math.min(i, all.length - 1))];
  box.focus();
  box.select();
};
function keep(otp, text, at) {
  const real = realOf(otp);
  const next = text.slice(0, boxesOf(otp).length);
  const was = real.value;
  real.value = next;
  draw(otp);
  boxAt(otp, at);
  if (next === was) return;
  changed(real, "input", "change");
  for (const box of boxesOf(otp))
    if (box.value && box.hasAttribute("aria-invalid")) changed(box, "change");
}
/** Typed or pasted at one box: a whole code fills all, less goes in from there. */
function take(otp, i, typed) {
  const n = boxesOf(otp).length;
  const text = realOf(otp).value;
  const from = Math.min(i, text.length);
  const next =
    typed.length >= n ? typed : text.slice(0, from) + typed + text.slice(from + typed.length);
  keep(otp, next, from + typed.length);
}
const without = (text, i) => text.slice(0, i) + text.slice(i + 1);
// First of all listeners: between two of them the watcher may run, and would draw the old code over what was just typed.
on(
  "input",
  (e) => {
    const box = up(e, ".pd-otp-box");
    if (!box) return;
    const otp = box.closest(".pd-otp");
    const i = boxesOf(otp).indexOf(box);
    const typed = clean(otp, box.value);
    if (typed) return take(otp, i, typed);
    if (box.value === "") return keep(otp, without(realOf(otp).value, i), i);
    draw(otp);
    box.select();
  },
  true,
);
on("paste", (e) => {
  const box = up(e, ".pd-otp-box");
  if (!box || box.readOnly) return;
  e.preventDefault();
  const otp = box.closest(".pd-otp");
  const text = clean(otp, e.clipboardData?.getData("text/plain") ?? "");
  if (text) take(otp, boxesOf(otp).indexOf(box), text);
});
on("keydown", (e) => {
  const box = up(e, ".pd-otp-box");
  if (!box || e.isComposing) return;
  const otp = box.closest(".pd-otp");
  const all = boxesOf(otp);
  const i = all.indexOf(box);
  const text = realOf(otp).value;
  const last = Math.min(text.length, all.length - 1);
  const cmd = e.ctrlKey || e.metaKey;
  const to = {
    ArrowLeft: cmd ? 0 : i - 1,
    ArrowRight: cmd ? last : i + 1,
    ArrowUp: 0,
    Home: 0,
    ArrowDown: last,
    End: last,
  }[e.key];
  if (to !== undefined) {
    e.preventDefault();
    boxAt(otp, to);
  } else if (box.readOnly) {
    return;
  } else if (e.key === "Backspace") {
    e.preventDefault();
    if (cmd) keep(otp, "", 0);
    else keep(otp, without(text, box.value ? i : Math.max(0, i - 1)), i - 1);
  } else if (e.key === "Delete") {
    e.preventDefault();
    keep(otp, without(text, i), i);
  }
});
on("mousedown", (e) => {
  const box = up(e, ".pd-otp-box");
  if (!box || box.disabled || e.button !== 0) return;
  e.preventDefault();
  box.focus();
  box.select();
});
on("focusin", (e) => {
  const box = up(e, ".pd-otp-box");
  if (!box) return;
  const otp = box.closest(".pd-otp");
  const length = realOf(otp).value.length;
  // Nobody starts behind a gap.
  if (boxesOf(otp).indexOf(box) > length) return boxAt(otp, length);
  draw(otp);
  box.select();
});

// ---- Slider: one or two <input type="range">. The stylesheet draws the line, the browser the keys and the drag
const rangesOf = (slider) => [...slider.querySelectorAll(".pd-slider-input")];
function setSlider(slider) {
  const all = rangesOf(slider);
  if (!all.length) return;
  const min = num(all[0].min, 0);
  const span = num(all[0].max, 100) - min || 1;
  const at = all.map((i) => (Number(i.value) - min) / span);
  slider.style.setProperty("--pd-lo", all.length > 1 ? at[0] : 0);
  slider.style.setProperty("--pd-hi", at.at(-1));
  const out = slider.querySelector(".pd-slider-value");
  const text = all.map((i) => Number(i.value).toLocaleString(root.lang || "en")).join(" \u2013 ");
  if (out && out.textContent !== text) out.textContent = text;
}
// The thumbs do not cross: one pushes the other along. Before anyone else reads the value.
on(
  "input",
  (e) => {
    const input = up(e, ".pd-slider-input");
    if (!input) return;
    const slider = input.closest(".pd-slider");
    const [low, high] = rangesOf(slider);
    if (high && Number(low.value) > Number(high.value)) {
      const other = input === low ? high : low;
      other.value = input.value;
      changed(other, "input");
    }
    setSlider(slider);
  },
  true,
);
on("keydown", (e) => {
  const input = up(e, ".pd-slider-input");
  if (!input || input.disabled) return;
  const way =
    { PageUp: 1, PageDown: -1 }[e.key] ??
    (e.shiftKey ? { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key] : undefined);
  if (!way) return;
  e.preventDefault();
  const was = input.value;
  input.value = String(Number(was) + way * 10);
  if (input.value !== was) changed(input, "input", "change");
});
// Of two thumbs, a press on the line takes the nearer one with it.
let drag = null;
const slide = (e) => {
  const { control, input, was } = drag;
  const r = control.getBoundingClientRect();
  const half = 10;
  let part = (e.clientX - r.left - half) / (r.width - half * 2);
  if (getComputedStyle(control).direction === "rtl") part = 1 - part;
  const min = num(input.min, 0);
  // The browser puts it on a step and between the ends.
  input.value = String(min + part * (num(input.max, 100) - min));
  if (input.value === was) return;
  drag.was = input.value;
  changed(input, "input");
};
on("pointerdown", (e) => {
  const control = e.target.matches?.(".pd-slider-control") && e.target;
  if (!control || e.button !== 0) return;
  const all = [...control.querySelectorAll("input")].filter((i) => !i.disabled);
  if (!all.length) return;
  e.preventDefault();
  const r = control.getBoundingClientRect();
  const min = num(all[0].min, 0);
  const span = num(all[0].max, 100) - min || 1;
  const far = (i) => Math.abs(r.left + ((Number(i.value) - min) / span) * r.width - e.clientX);
  const input = all.reduce((a, b) => (far(b) < far(a) ? b : a));
  input.focus({ preventScroll: true });
  control.setPointerCapture(e.pointerId);
  input.dataset.dragging = "";
  drag = { control, input, was: input.value, from: input.value };
  slide(e);
});
on("pointermove", (e) => drag && slide(e));
const drop = () => {
  if (!drag) return;
  delete drag.input.dataset.dragging;
  if (drag.input.value !== drag.from) changed(drag.input, "change");
  drag = null;
};
on("pointerup", drop);
on("pointercancel", drop);

// ---- Toggles: pressed or not. In a group the arrows move, and with one on a mark goes to it
const togglesOf = (group) => [...group.querySelectorAll(".pd-toggle")];
const pressed = (t) => t.getAttribute("aria-pressed") === "true";
function markToggle(group) {
  const on_ = togglesOf(group).filter(pressed);
  const [one] = on_;
  if (on_.length !== 1 || !one.offsetWidth) return delete group.dataset.glides;
  group.toggleAttribute("data-still", !("glides" in group.dataset));
  group.style.setProperty("--pd-x", `${one.offsetLeft}px`);
  group.style.setProperty("--pd-y", `${one.offsetTop}px`);
  group.style.setProperty("--pd-w", `${one.offsetWidth}px`);
  group.style.setProperty("--pd-h", `${one.offsetHeight}px`);
  group.dataset.glides = "";
}
const sized =
  "ResizeObserver" in window &&
  new ResizeObserver((all) => {
    for (const { target } of all) {
      delete target.dataset.glides;
      markToggle(target);
    }
  });
const stopAt = new WeakMap();
/** One stop for Tab in a group: where someone was, else what is on, else the first. */
function roving(group, at) {
  const all = togglesOf(group).filter((t) => !off(t));
  if (at) stopAt.set(group, at);
  const was = stopAt.get(group);
  const stop = all.includes(was) ? was : (all.find(pressed) ?? all[0]);
  for (const t of all) put(t, "tabindex", t === stop ? "0" : "-1");
}
function setToggle(t) {
  give(t, "type", "button");
  give(t, "aria-pressed", "false");
}
function setToggles(group) {
  give(group, "role", "group");
  for (const t of togglesOf(group)) setToggle(t);
  roving(group);
  if (sized) sized.observe(group);
  markToggle(group);
}
on("click", (e) => {
  const t = up(e, "button.pd-toggle");
  if (!t || off(t) || e.defaultPrevented) return;
  const group = t.closest(".pd-toggle-group");
  const now = !pressed(t);
  if (group && !("multiple" in group.dataset))
    for (const other of togglesOf(group))
      if (other !== t) other.setAttribute("aria-pressed", "false");
  t.setAttribute("aria-pressed", String(now));
  if (!group) return tell(t, "pd:change", { pressed: now, value: t.value });
  markToggle(group);
  tell(group, "pd:change", {
    value: togglesOf(group)
      .filter(pressed)
      .map((x) => x.value),
  });
});
on("focusin", (e) => {
  const t = up(e, ".pd-toggle");
  const group = t?.closest(".pd-toggle-group");
  if (group) roving(group, t);
});
on("keydown", (e) => {
  const t = up(e, ".pd-toggle");
  const group = t?.closest(".pd-toggle-group");
  if (!group) return;
  const along = group.dataset.orientation === "vertical" ? "y" : "x";
  const keys_ = along === "y" ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  if (![...keys_, "Home", "End"].includes(e.key)) return;
  const all = togglesOf(group).filter((x) => !off(x));
  const to = step(e, all, all.indexOf(t), along);
  if (!to) return;
  e.preventDefault();
  to.focus();
});

on("reset", (e) =>
  setTimeout(() => {
    for (const el of e.target.querySelectorAll(".pd-slider")) setSlider(el);
    for (const el of e.target.querySelectorAll(".pd-number-field")) ends(el);
    for (const el of e.target.querySelectorAll(".pd-otp")) setOtp(el);
  }),
);
SET.push(
  [".pd-number-field", setNumber],
  [".pd-otp", setOtp],
  [".pd-slider", setSlider],
  [".pd-toggle", setToggle],
  [".pd-toggle-group", setToggles],
);
WATCH.push("aria-pressed", "value", "disabled");
