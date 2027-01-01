// controls.js: segmented control, spring tabs, steppers, drums, slider, code lock, counter, download button, pill.
Object.assign(words, { checking: "Checking", downloading: "Downloading" });
const span = (name, hidden = true) => {
  const el = make("span", name);
  if (hidden) el.setAttribute("aria-hidden", "true");
  return el;
};
/** A form that is reset says nothing to its fields, so look again once it is done. */
const onReset = (field, run) => field.form?.addEventListener("reset", () => setTimeout(run));
const watch = (el, names, run) =>
  new MutationObserver(run).observe(el, { subtree: true, attributeFilter: names });
const sized = (el, run) =>
  typeof ResizeObserver === "function" && new ResizeObserver(run).observe(el);
const native = (field) => {
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
};

// ---- A cap on its side, as the push button: it goes down under the finger and comes up on a spring.
const pushKey = (btn) => {
  const cap = btn.querySelector(".pd-ctl-cap");
  const shade = btn.querySelector(".pd-ctl-shade");
  const ground = btn.querySelector(".pd-ctl-ground");
  let held = 0;
  let lean = 0;
  let later = 0;
  let rest = 0;
  const spring = new Spring(0, SPRINGS.press, (at) => {
    shade.style.opacity = clamp(at, 0, 1).toFixed(3);
    cap.style.transform = `translate3d(0, calc(var(--depth) * ${(at * 0.86).toFixed(4)}), 0) rotate(${(lean * at * 0.7).toFixed(3)}deg)`;
    ground.style.opacity = Math.max(0, 1 - at * 0.6).toFixed(3);
  });
  const down = (e) => {
    const busy = btn.dataset.state && btn.dataset.state !== "idle";
    if (off(btn) || busy || held || (e && e.button !== 0)) return;
    clearTimeout(later);
    held = performance.now();
    const r = btn.getBoundingClientRect();
    lean = e ? ((e.clientX - r.left) / r.width) * 2 - 1 : 0;
    spring.to(1, { set: SPRINGS.press });
    feel("down");
  };
  const lift = () => {
    if (!held) return;
    // A short tap still goes all the way.
    const wait = Math.max(0, 80 - (performance.now() - held));
    held = 0;
    later = setTimeout(() => {
      spring.to(rest, { set: SPRINGS.pop });
      feel("up");
    }, wait);
  };
  const key = (e) => e.key === " " || e.key === "Enter";
  btn.addEventListener("pointerdown", down);
  for (const type of ["pointerup", "pointerleave", "pointercancel", "blur"])
    btn.addEventListener(type, lift);
  btn.addEventListener("keydown", (e) => key(e) && !e.repeat && down());
  btn.addEventListener("keyup", (e) => key(e) && lift());
  return {
    rest(to) {
      rest = to;
      if (!held) spring.to(to, { set: SPRINGS.pop });
    },
  };
};

// ---- Segmented control: radios in a well, with one raised mark that goes to the chosen one
part(".pd-segmented", (box) => {
  const go = (still) => {
    const el = box.querySelector("input:checked")?.parentElement;
    if (!el?.offsetWidth) return delete box.dataset.glides;
    box.toggleAttribute("data-still", still || !box.hasAttribute("data-glides"));
    for (const [name, px] of [
      ["--pd-x", el.offsetLeft],
      ["--pd-y", el.offsetTop],
      ["--pd-w", el.offsetWidth],
      ["--pd-h", el.offsetHeight],
    ])
      box.style.setProperty(name, `${px}px`);
    box.dataset.glides = "";
  };
  go(true);
  sized(box, () => go(true));
  box.addEventListener("change", (e) => {
    go(false);
    tell(box, "pd:change", { value: e.target.value });
  });
  const radio = box.querySelector("input");
  if (radio) onReset(radio, () => go(false));
});

// ---- Spring tabs: one painted cap that is pulled from tab to tab
/** The end of the cap in front is on a stiff spring, the one behind on a soft one: it stretches and catches up. */
const FRONT = { stiffness: 900, damping: 56 };
const BACK = { stiffness: 420, damping: 40 };
const END = 14;
part(".pd-spring-tabs", (list) => {
  const cap = span("pd-spring-cap");
  list.prepend(cap);
  const tabs = () => [...list.querySelectorAll('[role="tab"]')];
  let l = 0;
  let r = 0;
  const draw = () => {
    // Held inside the tray, also when it is sent back half way with all its speed.
    const wide = list.clientWidth || Infinity;
    const from = Math.max(4, Math.min(l, wide - 4 - END * 2));
    const to = Math.max(from + END * 2, Math.min(r, wide - 4));
    cap.style.transform = `translate3d(${from.toFixed(2)}px, 0, 0)`;
    cap.style.width = `${(to - from).toFixed(2)}px`;
  };
  const left = new Spring(0, FRONT, (x) => {
    l = x;
    draw();
  });
  const right = new Spring(0, FRONT, (x) => {
    r = x;
    draw();
  });
  const go = (now) => {
    const tab = tabs().find((t) => t.getAttribute("aria-selected") === "true");
    if (!tab?.offsetWidth) return;
    const onward = tab.offsetLeft > left.target;
    // A list that has wrapped: to another row it goes at once, not across the words.
    now ||= cap.style.top !== `${tab.offsetTop}px`;
    cap.style.top = `${tab.offsetTop}px`;
    cap.style.height = `${tab.offsetHeight}px`;
    left.to(tab.offsetLeft, { now, set: onward ? BACK : FRONT });
    right.to(tab.offsetLeft + tab.offsetWidth, { now, set: onward ? FRONT : BACK });
  };
  const show = () => {
    for (const t of tabs()) {
      const on = t.getAttribute("aria-selected") === "true";
      put(t, "tabindex", on ? 0 : -1);
      const panel = byId(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    }
  };
  const choose = (tab) => {
    if (off(tab) || tab.getAttribute("aria-selected") === "true") return;
    const all = tabs();
    for (const t of all) t.setAttribute("aria-selected", String(t === tab));
    show();
    go(false);
    feel("notch", { at: all.length > 1 ? all.indexOf(tab) / (all.length - 1) : 0.5 });
    tell(list, "pd:change", { value: tab.value });
  };
  list.addEventListener("click", (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) choose(tab);
  });
  list.addEventListener("keydown", (e) => {
    const all = tabs();
    const i = all.indexOf(e.target);
    const n = all.length;
    const to = {
      ArrowRight: (i + 1) % n,
      ArrowLeft: (i - 1 + n) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (i < 0 || to === undefined) return;
    e.preventDefault();
    choose(all[to]);
    all[to].focus();
  });
  list.dataset.live = "";
  show();
  go(true);
  sized(list, () => go(true));
  watch(list, ["aria-selected"], () => {
    show();
    const tab = tabs().find((t) => t.getAttribute("aria-selected") === "true");
    // Only when the page chose another one: a press has sent the cap on its way already.
    if (tab && tab.offsetLeft !== left.target) go(false);
  });
});

// ---- Stepper: `data-current`, counted from 0, says where someone is
part(".pd-stepper", (list) => {
  let first = true;
  const draw = () => {
    const current = Number(list.dataset.current || 0);
    [...list.children].forEach((li, i) => {
      const state = i < current ? "done" : i === current ? "now" : "next";
      if (!first && li.dataset.state !== state) li.dataset.turned = "";
      li.dataset.state = state;
      if (state === "now") put(li, "aria-current", "step");
      else li.removeAttribute("aria-current");
      const done = li.querySelector(".pd-step-said");
      if (done) done.hidden = state !== "done";
      const face = li.querySelector(".pd-step-face");
      const tag = state === "done" && list.hasAttribute("data-back") ? "button" : "span";
      if (face.localName === tag) return;
      const next = make(tag, "pd-step-face");
      if (tag === "button") next.type = "button";
      next.append(...face.childNodes);
      const focused = document.activeElement === face;
      face.replaceWith(next);
      // Who went back with the keys stays on that step.
      if (focused) {
        if (tag === "span") next.tabIndex = -1;
        next.focus();
      }
    });
    first = false;
  };
  draw();
  list.addEventListener("click", (e) => {
    const face = e.target.closest("button.pd-step-face");
    if (!face) return;
    const step = [...list.children].indexOf(face.parentElement);
    if (tell(list, "pd:change", { step })) list.dataset.current = step;
  });
  new MutationObserver(draw).observe(list, { attributeFilter: ["data-current", "data-back"] });
});

// ---- Roll stepper: a counter like the one on a water meter
/** Where the next turn ends: the nearest place that shows the digit, in the way the number goes. */
const nextTurn = (at, digit, onward) => {
  const from = Math.round(at);
  const way = (digit - (((from % 10) + 10) % 10) + 10) % 10;
  return from + (onward ? way : way && way - 10);
};
const meterWheel = (digit) => {
  const strip = span("pd-roll-wheel", false);
  for (let i = 0; i < 10; i++) strip.append(make("span", "", i));
  const spring = new Spring(digit, SPRINGS.roll, (at) => {
    [...strip.children].forEach((el, i) => {
      // Each number at its shortest way from the middle, so the wheel has no end.
      const away = ((((i - at) % 10) + 15) % 10) - 5;
      el.style.transform = `translate3d(0, ${(away * 100).toFixed(2)}%, 0)`;
      el.style.opacity = Math.abs(away) < 1.2 ? "1" : "0";
    });
  });
  spring.paint(digit, 0);
  let shown = digit;
  return {
    el: strip,
    to(next, onward) {
      if (next === shown) return;
      shown = next;
      spring.to(nextTurn(spring.target, next, onward));
    },
  };
};
part(".pd-roll", (box) => {
  const input = box.querySelector("input");
  const face = box.querySelector(".pd-roll-window");
  const keys = [...box.querySelectorAll(".pd-roll-key")];
  const min = Number(input.min || 0);
  const max = Number(input.max || 999);
  const fit = (n) => clamp(Math.round(n), min, max);
  const digits = (n) => String(n).padStart(String(max).length, "0").split("").map(Number);
  let latest = fit(Number(input.value) || 0);
  const wheels = digits(latest).map(meterWheel);
  face.prepend(...wheels.map((w) => w.el));
  let timer = 0;
  let ran = false;
  const stop = () => clearTimeout(timer);
  const limits = () => {
    for (const key of keys) {
      key.disabled = input.disabled || (Number(key.dataset.by) < 0 ? latest <= min : latest >= max);
      if (key.disabled) stop();
    }
  };
  const apply = (next) => {
    if (next === latest) return;
    const onward = next > latest;
    latest = next;
    digits(next).forEach((d, i) => wheels[i]?.to(d, onward));
    feel("notch", { at: 0.3 + (next % 10) / 25, loud: 0.8 });
    limits();
    tell(box, "pd:change", { value: next });
  };
  const set = (to) => {
    const next = fit(to);
    if (next === latest || input.disabled) return;
    input.value = next;
    apply(next);
    native(input);
  };
  input.addEventListener("input", () => input.value !== "" && apply(fit(Number(input.value))));
  input.addEventListener("change", () => {
    if (input.value !== String(latest)) input.value = latest;
  });
  // The words in the field are not seen, so what is typed takes the place of all of it.
  input.addEventListener("focus", () => input.select());
  input.addEventListener("keydown", (e) => {
    const to = byKey(e.key, latest, { min, max, step: 1, page: 10 });
    if (to === undefined) return;
    e.preventDefault();
    set(to);
    input.select();
  });
  onReset(input, () => apply(fit(Number(input.value) || 0)));
  for (const key of keys) {
    const by = Number(key.dataset.by);
    pushKey(key);
    // Hold a key and it runs, faster the longer it is held.
    key.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      ran = false;
      let wait = 380;
      const go = () => {
        ran = true;
        set(latest + by);
        wait = Math.max(45, wait * 0.8);
        timer = setTimeout(go, wait);
      };
      stop();
      timer = setTimeout(go, wait);
    });
    for (const type of ["pointerup", "pointerleave", "pointercancel"])
      key.addEventListener(type, stop);
    key.addEventListener("click", (e) => (e.detail === 0 || !ran) && set(latest + by));
  }
  limits();
  box.dataset.live = "";
});

// ---- Drum picker: each column is a <select>, drawn as a drum
const ROLL = { stiffness: 210, damping: 24 };
const HELD = { stiffness: 1600, damping: 70 };
/** Height of a line where it is nearest, and how far apart two lines are on the drum, in degrees. */
const LINE = 38;
const APART = 27;
const R = LINE / ((APART * Math.PI) / 180);
part(".pd-drum", (drum) => {
  const select = drum.querySelector("select");
  const picker = drum.closest(".pd-drums");
  const strip = span("pd-drum-strip");
  for (const o of select.options) strip.append(make("span", "", o.text));
  drum.append(strip, span("pd-drum-shade"));
  const last = select.options.length - 1;
  const index = () => Math.max(0, select.selectedIndex);
  let passed = index();
  const spin = new Spring(passed, ROLL, (x) => {
    [...strip.children].forEach((line, i) => {
      const s = line.style;
      const deg = (i - x) * APART;
      if (Math.abs(deg) > 84) return (s.visibility = "hidden");
      const a = (deg * Math.PI) / 180;
      s.visibility = "visible";
      s.transform = `translate3d(0, ${(Math.sin(a) * R).toFixed(2)}px, 0) scale(${(0.86 + Math.cos(a) * 0.14).toFixed(4)}, ${Math.cos(a).toFixed(4)})`;
      s.opacity = (0.18 + 0.82 * Math.max(0, Math.cos(a)) ** 2.4).toFixed(3);
    });
    const n = Math.round(x);
    if (n === passed) return;
    passed = n;
    if (n >= 0 && n <= last) feel("notch", { at: last ? 0.25 + (n / last) * 0.5 : 0.5, loud: 0.8 });
  });
  const told = () => {
    put(drum, "aria-valuenow", index());
    put(drum, "aria-valuetext", select.options[index()]?.text ?? "");
  };
  drum.setAttribute("role", "spinbutton");
  drum.setAttribute("aria-label", select.getAttribute("aria-label") ?? select.name);
  drum.setAttribute("aria-valuemin", 0);
  drum.setAttribute("aria-valuemax", last);
  drum.tabIndex = select.disabled ? -1 : 0;
  if (select.disabled) drum.setAttribute("aria-disabled", "true");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  drum.dataset.live = "";
  told();
  spin.paint(spin.at, 0);
  let held = false;
  const go = (i, set = ROLL) => {
    const n = clamp(Math.round(i), 0, last);
    if (n !== select.selectedIndex) {
      select.selectedIndex = n;
      native(select);
      const value = {};
      for (const s of picker?.querySelectorAll("select") ?? [select]) value[s.name] = s.value;
      tell(picker ?? drum, "pd:change", { value });
    }
    told();
    spin.to(n, { set });
  };
  // Also when the page chose.
  select.addEventListener("change", () => {
    told();
    if (!held && spin.target !== index()) spin.to(index(), { set: ROLL });
  });
  onReset(select, () => {
    told();
    spin.to(index(), { set: ROLL });
  });
  let from = 0;
  drag(drum, {
    disabled: () => select.disabled,
    start: () => {
      held = true;
      from = spin.at;
      // A finger on a running drum stops it.
      spin.to(spin.at, { now: true });
    },
    move: ({ dy }) => {
      const raw = from - dy / LINE;
      const over = raw < 0 ? raw : raw > last ? raw - last : 0;
      spin.to(raw - over * 0.68, { set: HELD });
    },
    end: ({ moved, vy, y }) => {
      held = false;
      if (moved) return go(spin.target - (vy / LINE) * 0.17);
      // A tap on a line above or below brings it to the middle.
      const far = Math.abs(y) < LINE * 0.6 ? 0 : Math.sign(y) * (Math.abs(y) > LINE * 1.35 ? 2 : 1);
      go(Math.round(spin.at) + far);
    },
  });
  let typed = "";
  let when = 0;
  drum.addEventListener("keydown", (e) => {
    if (select.disabled) return;
    const to = byKey(e.key, index(), { min: 0, max: last, step: 1 });
    if (to !== undefined) {
      e.preventDefault();
      go(to);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      typed = e.timeStamp - when < 900 ? typed + e.key.toLowerCase() : e.key.toLowerCase();
      when = e.timeStamp;
      const hit = [...select.options].findIndex((o) => o.text.toLowerCase().startsWith(typed));
      if (hit >= 0) go(hit);
    }
  });
});

// ---- Bubble slider: a range field with a loose cap and a sign that hangs on it
part(".pd-bubble", (box) => {
  const input = box.querySelector("input");
  const tone = input.dataset.paint || "red";
  const format = box.dataset.format || "{}";
  const words_ = (v) => format.replace("{}", v);
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const share = () => (Number(input.value) - min) / (max - min || 1);
  const slot = span("pd-bubble-slot pd-slot");
  const fill = span("pd-bubble-fill pd-paint");
  fill.dataset.tone = tone;
  slot.append(span("pd-bubble-way"));
  slot.firstChild.append(fill);
  const way = span("pd-bubble-over");
  const rail = span("pd-bubble-rail");
  const held = span("pd-bubble-held");
  const knob = span("pd-bubble-knob pd-cap pd-paint");
  knob.dataset.tone = "cream";
  knob.append(span("pd-bubble-rib"), span("pd-bubble-rib"), span("pd-bubble-rib"));
  held.append(span("pd-bubble-shadow"), knob);
  const sign = span("pd-bubble-sign");
  const pop = span("pd-bubble-pop");
  const hang = span("pd-bubble-hang");
  const text = span("pd-bubble-text");
  hang.append(text, span("pd-bubble-tip"));
  pop.append(hang);
  sign.append(pop);
  rail.append(held, sign);
  way.append(rail);
  box.append(slot, way, span("pd-bubble-ring"));
  let lean = 0;
  let pressed = 0;
  const hold = () => {
    knob.style.transform = `translate3d(0, ${(pressed * 4).toFixed(2)}px, 0) rotate(${lean.toFixed(2)}deg)`;
  };
  // The sign hangs on the knob and swings after it.
  const swing = new Spring(0, { stiffness: 190, damping: 13 }, (at) => {
    hang.style.transform = `rotate(${(at * 26).toFixed(2)}deg)`;
  });
  const place = new Spring(share(), SPRINGS.follow, (at, speed) => {
    rail.style.transform = `translate3d(${(at * 100).toFixed(3)}%, 0, 0)`;
    fill.style.transform = `translate3d(${((at - 1) * 100).toFixed(3)}%, 0, 0)`;
    lean = clamp(speed * 2.6, -7, 7);
    hold();
    if (!calm()) swing.to(clamp(-speed * 0.35, -1, 1));
  });
  const press = new Spring(0, SPRINGS.press, (at) => {
    pressed = at;
    hold();
  });
  let was = input.value;
  const draw = () => {
    text.textContent = words_(input.value);
    put(input, "aria-valuetext", words_(input.value));
    place.to(share());
  };
  draw();
  place.paint(place.at, 0);
  input.addEventListener("input", () => {
    draw();
    if (input.value === was) return;
    was = input.value;
    feel("notch", { at: share(), loud: 0.8 });
    tell(box, "pd:change", { value: Number(input.value) });
  });
  input.addEventListener("change", draw);
  onReset(input, draw);
  const open = (yes) => box.toggleAttribute("data-open", yes);
  box.addEventListener("pointerdown", () => {
    if (input.disabled) return;
    open(true);
    press.to(1, { set: SPRINGS.press });
    feel("down", { loud: 0.7 });
  });
  const release = (e) => {
    if (input.disabled) return;
    open(false);
    press.to(0, { set: SPRINGS.pop });
    if (e.type === "pointerup") feel("up", { loud: 0.7 });
  };
  box.addEventListener("pointerup", release);
  box.addEventListener("pointercancel", release);
  input.addEventListener("focus", () => open(input.matches(":focus-visible")));
  input.addEventListener("blur", () => open(false));
  box.dataset.live = "";
});

// ---- Code lock: a wheel for each figure, over one field
/** A wheel with a blank and ten digits. */
const FACES = ["", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const faceOf = (digit) => Math.max(0, FACES.indexOf(digit));
const lockWheel = (digit) => {
  const el = span("pd-lock-wheel", false);
  const strip = span("pd-lock-strip", false);
  for (const f of FACES) {
    const face = make("span", "", f);
    if (!f) face.append(make("i"));
    strip.append(face);
  }
  el.append(strip, make("span", "pd-lock-here"));
  const roll = new Spring(faceOf(digit), SPRINGS.roll, (at) => {
    [...strip.children].forEach((face, i) => {
      face.style.transform = `translate3d(0, ${((i - at) * 100).toFixed(2)}%, 0)`;
      face.style.visibility = Math.abs(i - at) < 1.1 ? "visible" : "hidden";
    });
  });
  roll.paint(roll.at, 0);
  return { el, to: (d) => roll.to(faceOf(d)) };
};
part(".pd-lock", (box) => {
  const input = box.querySelector("input");
  const body = box.querySelector(".pd-lock-body");
  const frame = box.querySelector(".pd-lock-window");
  const shackle = box.querySelector(".pd-lock-shackle");
  const shown = box.querySelector(".pd-lock-words");
  const status = box.querySelector('[role="status"]');
  const length = input.maxLength > 0 ? input.maxLength : 4;
  const label = input.getAttribute("aria-label") ?? "";
  const clean = (t) => t.replace(/\D/g, "").slice(0, length);
  let code = clean(input.value);
  let state = "shut";
  let back = 0;
  const wheels = Array.from({ length }, (_, i) => lockWheel(code[i] ?? ""));
  const face = span("pd-lock-wheels");
  face.append(...wheels.map((w) => w.el), span("pd-lock-shade"));
  frame.append(face);
  const draw = () => {
    if (input.value !== code) input.value = code;
    const focused = document.activeElement === input;
    wheels.forEach((w, i) => {
      w.to(code[i] ?? "");
      w.el.toggleAttribute(
        "data-here",
        focused && state !== "open" && i === Math.min(code.length, length - 1),
      );
    });
  };
  const become = (to) => {
    state = box.dataset.state = to;
    input.readOnly = to === "open" || to === "asking";
    if (to === "wrong") input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    const now =
      to === "open"
        ? box.dataset.right
        : to === "wrong"
          ? box.dataset.wrong
          : to === "asking"
            ? words.checking
            : label;
    if (shown.textContent !== now) {
      shown.textContent = now;
      if (!calm()) shown.animate?.([{ opacity: 0 }, { opacity: 1 }], 180);
    }
    say(status, to === "wrong" || to === "open" ? now : "");
    draw();
  };
  const lift = new Spring(0, { stiffness: 620, damping: 17 }, (at) => {
    shackle.style.transform = `translate3d(0, ${(-at * 15).toFixed(2)}px, 0)`;
  });
  const shake = new Spring(0, { stiffness: 1500, damping: 18 }, (at) => {
    body.style.transform = `translate3d(${(at * 9).toFixed(2)}px, 0, 0)`;
  });
  /** The page says whether it is right: `e.detail.answer(true or false, or a promise of it)`. */
  const ask = async () => {
    const full = code;
    let answer;
    tell(box, "pd:check", { code: full, answer: (a) => (answer = a) });
    // Nobody asks: the code stays and goes with the form.
    if (answer === undefined) return;
    become("asking");
    let right;
    try {
      right = await answer;
    } catch {
      return become("shut");
    }
    if (right) {
      become("open");
      lift.to(1);
      feel("lever", { at: 0.6 });
      return tell(box, "pd:open", { code: full });
    }
    become("wrong");
    feel("deny");
    if (!calm()) shake.to(0, { kick: 62 });
    back = setTimeout(() => {
      code = "";
      draw();
      tell(box, "pd:change", { value: code });
    }, 520);
  };
  const take = (next) => {
    clearTimeout(back);
    code = next;
    become("shut");
    tell(box, "pd:change", { value: code });
  };
  input.addEventListener("input", () => {
    const next = clean(input.value);
    if (next === code || state === "open" || state === "asking") return draw();
    take(next);
    feel("notch", { at: 0.3 + next.length / (length * 2) });
    if (next.length === length) ask();
  });
  // The figures are written at the end, wherever on the wheels the field was pressed.
  const toEnd = () => input.setSelectionRange(code.length, code.length);
  input.addEventListener("focus", () => {
    toEnd();
    draw();
  });
  input.addEventListener("click", toEnd);
  input.addEventListener("blur", draw);
  onReset(input, () => {
    lift.to(0);
    take("");
  });
  const turning = { i: 0, was: 0 };
  drag(frame, {
    disabled: () => input.disabled || state === "open" || state === "asking",
    start: (d) => {
      const wide = frame.clientWidth;
      turning.i = clamp(Math.floor(((d.x + wide / 2) / wide) * length), 0, length - 1);
      turning.was = faceOf(code[turning.i] ?? "") || 1;
    },
    move: ({ dy, moved }) => {
      const { i, was } = turning;
      if (!moved || i > code.length) return;
      const digit = String((((was - 1 - Math.round(dy / 22)) % 10) + 10) % 10);
      if (code[i] === digit) return;
      take(code.slice(0, i) + digit + code.slice(i + 1));
      feel("notch", { at: 0.3 + Number(digit) / 22 });
    },
    end: ({ moved }) => {
      if (moved && code.length === length) ask();
      input.focus();
      toEnd();
    },
  });
  box.dataset.live = "";
  draw();
});

// ---- Count up: a number on wheels
/**
 * Where the wheel for tens, hundreds and so on stands when the counter shows `value`. It only goes on while the wheel to
 * its right goes from nine to nought.
 */
const wheelAt = (value, place) => {
  const x = Math.abs(value) / 10 ** place;
  if (!place) return x % 10;
  const whole = Math.floor(x + 1e-9);
  const last = 1 / 10 ** place;
  const turn = Math.max(0, (x - whole - (1 - last)) / last);
  return (whole % 10) + Math.min(1, turn);
};
/** A number as its signs: digits with the place they have, and what stands between them. */
const signsOf = (value, format) => {
  const parts = format.formatToParts(value);
  const whole = parts.filter((p) => p.type === "integer").reduce((n, p) => n + p.value.length, 0);
  const small = parts.find((p) => p.type === "fraction")?.value.length ?? 0;
  let place = whole + small;
  const signs = parts.flatMap(({ type, value: text }) =>
    type === "integer" || type === "fraction"
      ? Array.from(text, (digit) => ({ digit, place: --place }))
      : [{ digit: text, place: -1 }],
  );
  const digits = signs.reduce((n, s) => (s.place < 0 ? n : n * 10 + Number(s.digit)), 0);
  return { signs, small, digits };
};
part(".pd-count", (box) => {
  const said = box.querySelector(".pd-sr-only");
  const face = box.querySelector(".pd-count-face");
  let nf;
  try {
    nf = new Intl.NumberFormat(
      box.dataset.locale || "en",
      JSON.parse(box.dataset.format || "null") ?? undefined,
    );
  } catch {
    nf = new Intl.NumberFormat("en");
  }
  let at = Number(box.dataset.from || 0);
  let seen = false;
  let frame = 0;
  let value = 0;
  let paint;
  const build = () => {
    value = Number(box.dataset.value || 0);
    const { signs, small, digits } = signsOf(value, nf);
    const each = value
      ? digits / Math.abs(value)
      : 10 ** small * (nf.resolvedOptions().style === "percent" ? 100 : 1);
    const wheels = [];
    const between = [];
    face.replaceChildren(
      ...signs.map(({ digit, place }, i) => {
        if (place < 0) {
          const sign = make("span", "", digit);
          // A comma shows once there is something before it.
          const next = signs.slice(i + 1).find((s) => s.place >= 0)?.place ?? -1;
          if (signs.slice(0, i).some((s) => s.place >= 0) && next >= small)
            between.push([sign, next + 1]);
          return sign;
        }
        const window_ = make("span", "pd-count-wheel");
        const strip = make("span", "pd-count-strip");
        for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) strip.append(make("span", "", n));
        window_.append(strip);
        wheels.push([strip, place]);
        return window_;
      }),
    );
    say(said, nf.format(value));
    paint = (now) => {
      at = now;
      const steps = now === value ? digits : Math.abs(now) * each;
      for (const [strip, place] of wheels) {
        strip.style.transform = `translate3d(0,${(-wheelAt(steps, place) * 100) / 11}%,0)`;
        // Noughts before the number are not there yet.
        const early = place > small && steps < 10 ** place * (1 - 1 / 10 ** place);
        strip.parentElement.style.opacity = early ? "0" : "1";
      }
      for (const [sign, above] of between) sign.style.opacity = steps < 10 ** above ? "0" : "1";
    };
  };
  const end = () => tell(box, "pd:end", { value });
  const run = () => {
    cancelAnimationFrame(frame);
    if (!seen) return paint(at);
    if (calm()) {
      paint(value);
      return end();
    }
    const start = at;
    if (start === value) return paint(value);
    const seconds = Number(box.dataset.seconds || 1.4);
    const began = performance.now();
    const tick = (now) => {
      const t = clamp((now - began) / 1000 / seconds, 0, 1);
      // Quick at first, and a long soft end on which the last wheels can be read.
      paint(t < 1 ? start + (value - start) * (1 - (1 - t) ** 4) : value);
      if (t < 1) frame = requestAnimationFrame(tick);
      else end();
    };
    paint(start);
    frame = requestAnimationFrame(tick);
  };
  build();
  paint(at);
  if (typeof IntersectionObserver === "undefined") {
    seen = true;
    run();
  } else {
    const look = new IntersectionObserver(
      ([x]) => {
        if (!x?.isIntersecting) return;
        look.disconnect();
        seen = true;
        run();
      },
      { threshold: 0.6 },
    );
    look.observe(box);
  }
  new MutationObserver(() => {
    build();
    run();
  }).observe(box, { attributeFilter: ["data-value"] });
});

// ---- Download button: it stays down while it works
part(".pd-download", (btn) => {
  const bar = btn.querySelector(".pd-download-bar");
  const number = btn.querySelector(".pd-download-number");
  const status = btn.querySelector('[role="status"]');
  const done = btn.querySelector(".pd-download-done > span:last-child")?.textContent ?? "";
  const tone = btn.dataset.tone;
  const key = pushKey(btn);
  let goal = 0;
  let shown = 0;
  let frame = 0;
  const level = new Spring(0, { stiffness: 260, damping: 28 }, (at) => {
    // It never goes back, not even by the breath a spring takes past its goal.
    shown = Math.max(shown, clamp(at, 0, 1));
    bar.style.transform = `translate3d(${((shown - 1) * 100).toFixed(2)}%, 0, 0)`;
    number.textContent = `${Math.round(shown * 100)}%`;
  });
  const become = (state) => {
    btn.dataset.state = state;
    btn.dataset.tone = state === "done" ? "teal" : tone;
    if (state === "loading") btn.setAttribute("aria-busy", "true");
    else btn.removeAttribute("aria-busy");
    key.rest(state === "loading" ? 0.8 : 0);
    say(status, state === "loading" ? words.downloading : state === "done" ? done : "");
  };
  const finish = () => {
    level.to(1, { now: true });
    become("done");
    feel("done");
    const wait = Number(btn.dataset.reset || 1800);
    if (wait > 0) setTimeout(() => become("idle"), wait);
  };
  btn.addEventListener("click", (e) => {
    if (off(btn) || btn.dataset.state !== "idle") return e.preventDefault();
    become("loading");
    goal = shown = 0;
    level.to(0, { now: true });
    let work;
    tell(btn, "pd:download", {
      report: (pct) => level.to((goal = Math.max(goal, clamp(pct, 0, 100) / 100))),
      wait: (promise) => (work = promise),
    });
    if (work !== undefined) {
      e.preventDefault();
      return Promise.resolve(work).then(finish, () => {
        cancelAnimationFrame(frame);
        feel("deny");
        become("idle");
      });
    }
    if (calm()) return setTimeout(finish, 350);
    const duration = Number(btn.dataset.duration || 1600);
    const start = performance.now();
    const tick = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      level.to(1 - (1 - t) ** 2.2, { set: SPRINGS.follow });
      if (t >= 1) finish();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });
});

// ---- Magnetic pill: a checkbox that catches half way in and leans to the mouse
/** How far in a chosen one stays, of all its depth. */
const LATCHED = 0.55;
part(".pd-pill", (pill) => {
  const input = pill.querySelector("input");
  const cap = pill.querySelector(".pd-pill-cap");
  const pos = { x: 0, y: 0, press: 0 };
  const rest = () => (input.checked ? LATCHED : 0);
  const draw = () => {
    cap.style.transform = `translate3d(${pos.x.toFixed(2)}px, calc(var(--depth) * ${pos.press.toFixed(4)} + ${pos.y.toFixed(2)}px), 0)`;
  };
  const on_ = (name, set, start) =>
    new Spring(start, set, (at) => {
      pos[name] = at;
      draw();
    });
  const sx = on_("x", SPRINGS.follow, 0);
  const sy = on_("y", SPRINGS.follow, 0);
  const press = on_("press", SPRINGS.press, rest());
  press.paint(press.at, 0);
  let held = false;
  const down = () => {
    if (input.disabled || held) return;
    held = true;
    press.to(1, { set: SPRINGS.press });
    feel(input.checked ? "release" : "latch");
  };
  const lift = () => {
    if (!held) return;
    held = false;
    press.to(rest(), { set: SPRINGS.pop });
  };
  const away = () => {
    sx.to(0, { set: SPRINGS.pop });
    sy.to(0, { set: SPRINGS.pop });
    lift();
  };
  pill.addEventListener("pointermove", (e) => {
    if (input.disabled || calm() || e.pointerType === "touch") return;
    const r = pill.getBoundingClientRect();
    sx.to(((e.clientX - r.left) / r.width - 0.5) * 6, { set: SPRINGS.follow });
    sy.to(((e.clientY - r.top) / r.height - 0.5) * 3, { set: SPRINGS.follow });
  });
  pill.addEventListener("pointerdown", (e) => e.button === 0 && down());
  pill.addEventListener("pointerup", lift);
  pill.addEventListener("pointerleave", away);
  pill.addEventListener("pointercancel", away);
  input.addEventListener("keydown", (e) => {
    if ((e.key !== " " && e.key !== "Enter") || e.repeat) return;
    down();
    // As a button, not as a checkbox that sends its form.
    if (e.key === "Enter") {
      e.preventDefault();
      input.click();
    }
  });
  input.addEventListener("keyup", lift);
  input.addEventListener("blur", lift);
  const settle = () => !held && press.to(rest(), { set: SPRINGS.pop });
  input.addEventListener("change", settle);
  onReset(input, settle);
});
