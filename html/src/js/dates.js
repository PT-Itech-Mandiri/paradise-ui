// Combobox, autocomplete, calendar, date picker, colour picker, server errors of a form and the line of a file.
Object.assign(words, {
  clear: "Clear",
  openList: "Open the list",
  nothing: "Nothing found",
  searching: "Searching\u2026",
  remove: (name) => `Remove ${name}`,
  calendar: "Calendar",
  today: "Today, ",
  selected: ", selected",
  monthBefore: "Go to the Previous Month",
  monthAfter: "Go to the Next Month",
  chooseDate: "Choose a date",
  chooseDates: "Choose dates",
  lastDays: (n) => `Last ${n} days`,
  area: "Hue and saturation",
  areaKind: "two way slider",
  areaValue: (h, s, hex) => `Hue ${h} degrees, saturation ${s} percent, ${hex}`,
  brightness: "Brightness",
  hex: "Hex colour",
});

const icon = (name) => {
  const i = make("span", "pd-icon");
  Object.assign(i, { ariaHidden: "true" });
  i.dataset.icon = name;
  return i;
};
const press = (name, label) => {
  const b = make("button", name);
  b.type = "button";
  if (label) b.setAttribute("aria-label", label);
  return b;
};
/** Only a change is written: the page watches `disabled` and what is in a part, and would answer for ever. */
const shutOff = (el, yes) => el.disabled === yes || (el.disabled = yes);
const say = (el, text) => el.textContent === String(text) || (el.textContent = text);
const send = (el, how) => {
  el.dispatchEvent(
    how
      ? new InputEvent("input", { bubbles: true, ...how })
      : new Event("input", { bubbles: true }),
  );
  el.dispatchEvent(new Event("change", { bubbles: true }));
};

// ---- Combobox and autocomplete: an <input list> or a <select multiple> with a list of ours
const COMBO = ".pd-combobox, .pd-autocomplete";
const combos = new WeakMap();
let sending = false;
const fold_ = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
const free = (box) => box.classList.contains("pd-autocomplete");
const several = (box) => box.querySelector(":scope > select[multiple]");
const field_ = (box) => box.querySelector(".pd-combo input:not([type=hidden])");
const source = (box, input) =>
  several(box) ?? box.querySelector("datalist") ?? byId(input.dataset.list);
const choicesOf = (box, input) =>
  [...(source(box, input)?.options ?? [])].map((o) => ({
    option: o,
    value: o.value,
    label: several(box) ? o.label : o.value,
    note: o.dataset.note,
    off: o.disabled,
  }));
const isOpen = (st) => st.pop.matches(":popover-open");

function setCombo(box) {
  const select = several(box);
  let st = combos.get(box);
  if (select && !box.querySelector(":scope > .pd-combo")) {
    const chips = make("div", "pd-combo");
    chips.dataset.chips = "";
    const typing = make("input");
    Object.assign(typing, { type: "text", autocomplete: "off", spellcheck: false });
    typing.setAttribute("aria-label", select.getAttribute("aria-label") ?? "");
    if (!typing.getAttribute("aria-label")) typing.removeAttribute("aria-label");
    chips.append(typing);
    select.after(chips);
    select.tabIndex = -1;
    select.ariaHidden = "true";
    const label = box.closest(".pd-field")?.querySelector("label.pd-label");
    if (label) label.htmlFor = idOf(typing);
  }
  const input = field_(box);
  if (!input) return;
  if (!st || !box.contains(st.pop)) {
    const pop = make("div", "pd-listbox pd-combo-list");
    pop.popover = "manual";
    Object.assign(pop.dataset, { align: "start", byScript: "" });
    const status = make("div", "pd-combo-status");
    status.setAttribute("role", "status");
    const lines = make("div", "pd-combo-lines");
    lines.setAttribute("role", "listbox");
    if (select) lines.setAttribute("aria-multiselectable", "true");
    idOf(lines);
    const empty = make("div", "pd-combo-empty");
    pop.append(status, empty, lines);
    box.append(pop);
    st = { pop, status, lines, empty, query: null, at: -1, kept: input.value, sig: "" };
    combos.set(box, st);
    if (input.list) {
      input.dataset.list = input.getAttribute("list");
      input.removeAttribute("list");
    }
    put(input, "role", "combobox");
    put(input, "autocomplete", "off");
    put(input, "aria-autocomplete", "list");
    put(input, "aria-expanded", "false");
    put(input, "aria-controls", lines.id);
  }
  give(box, "data-ready", "");
  const name =
    box.querySelector("label.pd-label") ?? box.closest(".pd-field")?.querySelector(".pd-label");
  if (name && !st.lines.hasAttribute("aria-label"))
    st.lines.setAttribute("aria-label", name.textContent.trim());
  if (select) {
    chips(box);
    for (const a of ["aria-describedby", "aria-invalid"]) {
      const v = select.getAttribute(a);
      if (v === null) input.removeAttribute(a);
      else put(input, a, v);
    }
    shutOff(input, select.disabled);
  }
  box.toggleAttribute("data-filled", input.value !== "");
  if (isOpen(st)) {
    draw_(box, st);
    if (free(box) && !st.lines.firstChild) shut(box, st);
  }
}

function chips(box) {
  const select = several(box);
  const row = box.querySelector(":scope > .pd-combo");
  const input = field_(box);
  const chosen = [...select.options].filter((o) => o.selected);
  const sig = chosen.map((o) => `${o.value}\n${o.label}`).join("\n\n");
  put(input, "placeholder", chosen.length ? "" : (box.dataset.placeholder ?? ""));
  if (row.dataset.sig === sig && row.children.length === chosen.length + 1) return;
  row.dataset.sig = sig;
  // Those behind one that goes close up.
  const places = new Map(
    [...row.querySelectorAll(".pd-chip")].map((c) => [
      c.dataset.value,
      [c.offsetLeft, c.offsetTop],
    ]),
  );
  for (const c of row.querySelectorAll(".pd-chip")) c.remove();
  for (const o of chosen) {
    const chip = make("span", "pd-chip", o.label);
    chip.tabIndex = -1;
    chip.dataset.value = o.value;
    chip.setAttribute("aria-label", o.label);
    const x = press("", words.remove(o.label));
    x.tabIndex = -1;
    x.disabled = select.disabled;
    x.append(icon("x"));
    chip.append(x);
    input.before(chip);
  }
  if (keys && document.activeElement === input) return;
  for (const c of row.querySelectorAll(".pd-chip")) {
    const old = places.get(c.dataset.value);
    if (!old) continue;
    const [x, y] = [old[0] - c.offsetLeft, old[1] - c.offsetTop];
    if (x || y) play(c, { translate: [`${x}px ${y}px`, "0 0"] });
  }
}

function draw_(box, st) {
  const input = field_(box);
  const all = choicesOf(box, input);
  const q = box.dataset.filter === "none" || st.query === null ? "" : fold_(st.query.trim());
  const shown = q ? all.filter((c) => fold_(c.label).includes(q)) : all;
  const busy = box.getAttribute("aria-busy") === "true";
  const status = box.dataset.status ?? "";
  const picked = (c) => (several(box) ? c.option.selected : !free(box) && c.value === input.value);
  const sig = JSON.stringify([
    shown.map((c) => [c.value, c.label, c.note, c.off, picked(c)]),
    busy,
    status,
  ]);
  say(
    st.empty,
    !free(box) && !busy && !status && !shown.length ? (box.dataset.empty ?? words.nothing) : "",
  );
  if (st.sig === sig) return;
  st.sig = sig;
  st.shown = shown;
  st.status.replaceChildren();
  if (busy || status) {
    const line = make("span", "pd-combo-note");
    if (busy) {
      const spin = make("span", "pd-spinner");
      spin.ariaHidden = "true";
      line.append(spin);
    }
    line.append(busy ? words.searching : status);
    st.status.append(line);
  }
  st.lines.replaceChildren(
    ...shown.map((c, i) => {
      const line = make("div", "pd-option pd-combo-item");
      line.id = `${st.lines.id}-${i}`;
      line.setAttribute("role", "option");
      line.ariaSelected = String(picked(c));
      if (c.off) line.ariaDisabled = "true";
      line.dataset.at = i;
      line.append(make("span", "pd-combo-text", c.label));
      if (c.note) line.append(make("span", "pd-option-note", c.note));
      return line;
    }),
  );
  st.at = -1;
  delete st.lines.dataset.glides;
  input.removeAttribute("aria-activedescendant");
}

function light(box, st, at, still = keys) {
  const input = field_(box);
  st.lines.querySelector("[data-highlighted]")?.removeAttribute("data-highlighted");
  const line = st.lines.children[at];
  st.at = line ? at : -1;
  if (!line) {
    delete st.lines.dataset.glides;
    return input.removeAttribute("aria-activedescendant");
  }
  line.dataset.highlighted = "";
  put(input, "aria-activedescendant", line.id);
  st.lines.toggleAttribute("data-still", still || !("glides" in st.lines.dataset));
  st.lines.style.setProperty("--pd-y", `${line.offsetTop}px`);
  st.lines.style.setProperty("--pd-h", `${line.offsetHeight}px`);
  st.lines.dataset.glides = "";
  if (still) line.scrollIntoView({ block: "nearest" });
}
/** The next line that can be chosen, round the ends. */
function move(box, st, by) {
  const n = st.lines.children.length;
  for (let i = 1; i <= n; i++) {
    const at = st.at < 0 ? (by > 0 ? i - 1 : n - i) : (((st.at + by * i) % n) + n) % n;
    if (!off(st.lines.children[at])) return light(box, st, at);
  }
}
function openCombo(box, st) {
  const input = field_(box);
  if (input.disabled || input.readOnly) return false;
  draw_(box, st);
  if (free(box) && !st.lines.firstChild) return false;
  if (isOpen(st)) return true;
  const row = input.closest(".pd-combo");
  openers.set(st.pop, row);
  st.pop.style.width = `${Math.max(row.offsetWidth, 192)}px`;
  st.pop.showPopover();
  put(input, "aria-expanded", "true");
  const chosen = st.lines.querySelector('[aria-selected="true"]');
  if (chosen && !several(box)) {
    light(box, st, Number(chosen.dataset.at), true);
    chosen.scrollIntoView({ block: "nearest" });
  }
  return true;
}
function shut(box, st) {
  st.query = null;
  if (!isOpen(st)) return;
  st.pop.hidePopover();
  const input = field_(box);
  put(input, "aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
}
on(
  "toggle",
  (e) => {
    // The group is not what opens: its input says so.
    if (e.target.matches(".pd-combo-list")) openers.get(e.target)?.removeAttribute("aria-expanded");
  },
  true,
);
function write(box, st, text, what) {
  const input = field_(box);
  const changed = input.value !== text;
  input.value = text;
  st.kept = text;
  box.toggleAttribute("data-filled", text !== "");
  if (!changed) return;
  sending = true;
  send(input, what);
  sending = false;
  tell(box, "pd:change", { value: text });
}
function pick(box, st, line) {
  const c = st.shown?.[Number(line.dataset.at)];
  if (!c || c.off) return;
  const select = several(box);
  if (!select) {
    shut(box, st);
    return write(box, st, c.label, { inputType: "insertReplacementText" });
  }
  c.option.selected = !c.option.selected;
  const input = field_(box);
  input.value = "";
  st.query = null;
  send(select);
  chips(box);
  draw_(box, st);
  light(box, st, Number(line.dataset.at), true);
  tell(box, "pd:change", { value: [...select.selectedOptions].map((o) => o.value) });
}
function unchip(box, st, value) {
  const select = several(box);
  const o = [...select.options].find((x) => x.value === value);
  if (!o || select.disabled) return;
  o.selected = false;
  send(select);
  chips(box);
  if (isOpen(st)) draw_(box, st);
  tell(box, "pd:change", { value: [...select.selectedOptions].map((x) => x.value) });
}
/** A combobox takes only what stands in its list: what was typed half goes back. */
function settle(box) {
  const st = combos.get(box);
  if (!st) return;
  shut(box, st);
  const input = field_(box);
  if (several(box)) return void (input.value = "");
  if (free(box)) return;
  if (!input.value) return write(box, st, "");
  const same = choicesOf(box, input).find((c) => fold_(c.label) === fold_(input.value));
  write(box, st, same ? same.label : st.kept);
}
const comboOf = (e) => {
  const box = up(e, COMBO);
  const st = box && combos.get(box);
  return st ? [box, st] : null;
};
on("input", (e) => {
  const at = comboOf(e);
  if (!at || sending || e.target !== field_(at[0])) return;
  const [box, st] = at;
  st.query = e.target.value;
  box.toggleAttribute("data-filled", e.target.value !== "");
  if (openCombo(box, st)) {
    draw_(box, st);
    light(box, st, -1);
  } else if (free(box)) shut(box, st);
});
on("keydown", (e) => {
  const chip = up(e, ".pd-chip");
  const at = comboOf(e);
  if (!at) return;
  const [box, st] = at;
  const input = field_(box);
  if (chip) {
    const all = [...box.querySelectorAll(".pd-chip")];
    const i = all.indexOf(chip);
    if (e.key === "ArrowLeft") (all[i - 1] ?? chip).focus();
    else if (e.key === "ArrowRight") (all[i + 1] ?? input).focus();
    else if (e.key === "Backspace" || e.key === "Delete") {
      unchip(box, st, chip.dataset.value);
      (box.querySelectorAll(".pd-chip")[i] ?? input).focus();
    } else if (e.key === "Escape") input.focus();
    else if (e.key.length === 1 && e.key !== " ") return input.focus();
    else return;
    return e.preventDefault();
  }
  if (e.target !== input || e.isComposing) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const by = e.key === "ArrowDown" ? 1 : -1;
    if (e.altKey && by < 0) return shut(box, st);
    const was = isOpen(st);
    if (openCombo(box, st) && !e.altKey && (was || st.at < 0)) move(box, st, by);
  } else if (e.key === "Enter" && isOpen(st)) {
    if (st.at >= 0) {
      e.preventDefault();
      pick(box, st, st.lines.children[st.at]);
    } else shut(box, st);
  } else if (e.key === "Escape") {
    if (isOpen(st)) {
      e.preventDefault();
      e.stopPropagation();
      shut(box, st);
    } else if (input.value && free(box)) {
      e.preventDefault();
      write(box, st, "");
    }
  } else if (e.key === "Tab") shut(box, st);
  else if (several(box) && !input.value && (e.key === "Backspace" || e.key === "ArrowLeft")) {
    const all = [...box.querySelectorAll(".pd-chip")];
    const last = all.at(-1);
    if (!last) return;
    e.preventDefault();
    if (e.key === "ArrowLeft") last.focus();
    else unchip(box, st, last.dataset.value);
  }
});
// The focus stays in the field while the mouse is on the list or a cross.
on("mousedown", (e) => up(e, ".pd-combo-list, .pd-combo button") && e.preventDefault());
on("pointermove", (e) => {
  const line = e.pointerType === "mouse" && up(e, ".pd-combo-item");
  const at = line && comboOf(e);
  if (at && !off(line) && at[1].at !== Number(line.dataset.at))
    light(at[0], at[1], Number(line.dataset.at), false);
});
on("click", (e) => {
  const at = comboOf(e);
  if (!at) return;
  const [box, st] = at;
  const input = field_(box);
  const line = up(e, ".pd-combo-item");
  if (line) return pick(box, st, line);
  const chip = up(e, ".pd-chip");
  if (up(e, ".pd-chip button")) {
    unchip(box, st, chip.dataset.value);
    input.focus();
    return;
  }
  if (up(e, ".pd-combo-clear")) {
    st.query = null;
    write(box, st, "");
    input.focus();
    if (isOpen(st)) draw_(box, st);
    return;
  }
  if (up(e, ".pd-combo-open")) {
    input.focus();
    if (isOpen(st)) shut(box, st);
    else openCombo(box, st);
    return;
  }
  if (up(e, ".pd-combo") && !chip) {
    input.focus();
    if (!free(box) || "onClick" in box.dataset) openCombo(box, st);
  }
});
on("focusout", (e) => {
  const box = up(e, COMBO);
  if (box && !box.contains(e.relatedTarget)) settle(box);
});
on("focusin", (e) => {
  // The field of several holds its <select>: what the browser or the label finds goes on to the input.
  const s = e.target.matches?.("select[multiple]") && e.target.closest(COMBO);
  if (s) field_(s)?.focus();
});
on("submit", (e) => e.target.querySelectorAll(COMBO).forEach(settle), true);
on("reset", (e) =>
  setTimeout(() => {
    for (const box of e.target.querySelectorAll(COMBO)) {
      const st = combos.get(box);
      if (!st) continue;
      shut(box, st);
      st.kept = field_(box).value;
      setCombo(box);
    }
  }),
);
SET.push([COMBO, setCombo]);
WATCH.push("aria-busy", "data-status");

// ---- Calendar: a grid of days over its own date inputs, which keep the values
const models = new WeakMap();
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = (s) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s ?? "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const months = (d, n) => {
  const to = new Date(d.getFullYear(), d.getMonth() + n, 1);
  to.setDate(Math.min(d.getDate(), new Date(to.getFullYear(), to.getMonth() + 1, 0).getDate()));
  return to;
};
const monthNo = (d) => d.getFullYear() * 12 + d.getMonth();
const localeOf = (el) => el.dataset.locale ?? "en-GB";
/** What a click on a day does to a range, as react-day-picker does it. */
const range = ([from, to], d) => {
  if (!from) return [d, d];
  if (!to) return d === from ? [from, d] : d < from ? [d, from] : [from, d];
  if (from === d && to === d) return [];
  if (from === d) return [d, d];
  if (to === d) return [d, d];
  return d < from ? [d, to] : [from, d];
};
const shutDay = (el, d) => {
  const { dataset } = el;
  const s = iso(d);
  return (
    (dataset.disabledWeekdays ?? "").split(",").includes(String(d.getDay())) ||
    (dataset.disabled ?? "").split(",").includes(s) ||
    (dataset.min && s < dataset.min) ||
    (dataset.max && s > dataset.max)
  );
};
/** The values of a calendar on its own: in date inputs that it hides. */
const own = (el) => {
  const inputs = () => [...el.querySelectorAll(":scope > input")];
  const mode = el.dataset.mode ?? "single";
  return {
    mode,
    box: el,
    get: () =>
      mode === "range"
        ? inputs().map((i) => i.value)
        : inputs()
            .map((i) => i.value)
            .filter(Boolean),
    set: (all) => {
      if (mode !== "multiple") {
        inputs().forEach((i, k) => {
          const v = all[k] ?? "";
          if (i.value === v) return;
          i.value = v;
          send(i);
        });
      } else {
        const name = el.dataset.name ?? inputs()[0]?.name ?? "";
        el.dataset.name = name;
        for (const i of inputs()) i.remove();
        for (const v of all) {
          const i = make("input");
          Object.assign(i, { type: "hidden", name, value: v });
          el.prepend(i);
        }
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    },
  };
};
const views = new WeakMap();
function viewOf(el, model) {
  let v = views.get(el);
  const first = model.get().find(Boolean);
  const start = el.dataset.month ? day(`${el.dataset.month}-01`) : (day(first) ?? new Date());
  if (!v || v.asked !== el.dataset.month) {
    v = {
      asked: el.dataset.month,
      month: new Date(start.getFullYear(), start.getMonth(), 1),
      focus: "",
      sig: "",
    };
    views.set(el, v);
  }
  return v;
}
function drawCalendar(el) {
  const model = models.get(el);
  if (!model) return;
  const v = viewOf(el, model);
  let root = el.querySelector(":scope > .pd-calendar-month");
  if (!root) {
    root = make("div", "pd-calendar-month");
    const nav = make("div", "pd-calendar-nav");
    const back = press("", words.monthBefore);
    back.dataset.step = "-1";
    back.append(icon("chevron-left"));
    const on_ = press("", words.monthAfter);
    on_.dataset.step = "1";
    on_.append(icon("chevron-right"));
    nav.append(back, on_);
    const caption = make("div", "pd-calendar-caption");
    caption.setAttribute("role", "status");
    root.append(nav, caption, make("div", "pd-calendar-grid"));
    el.append(root);
    v.sig = "";
  }
  const values = model.get();
  const today = iso(new Date());
  const locale = localeOf(el);
  const { dataset } = el;
  const sig = JSON.stringify([
    monthNo(v.month),
    values,
    v.focus,
    today,
    locale,
    model.mode,
    dataset.disabledWeekdays,
    dataset.disabled,
    dataset.min,
    dataset.max,
  ]);
  if (v.sig === sig) return;
  const was = v.sig ? v.drawn : undefined;
  v.sig = sig;
  v.drawn = monthNo(v.month);
  const title = v.month.toLocaleDateString(locale, { month: "long", year: "numeric" });
  root.querySelector(".pd-calendar-caption").textContent = title;
  for (const b of root.querySelectorAll("[data-step]")) {
    const to = months(v.month, Number(b.dataset.step));
    const out =
      (dataset.min && iso(new Date(to.getFullYear(), to.getMonth() + 1, 0)) < dataset.min) ||
      (dataset.max && iso(to) > dataset.max);
    b.setAttribute("aria-disabled", String(Boolean(out)));
  }
  const table = make("table");
  table.setAttribute("role", "grid");
  table.setAttribute("aria-label", title);
  if (model.mode !== "single") table.setAttribute("aria-multiselectable", "true");
  const head = make("tr");
  head.setAttribute("role", "row");
  // Monday first, as the React one.
  const first = add(v.month, -((v.month.getDay() + 6) % 7));
  for (let i = 0; i < 7; i++) {
    const d = add(first, i);
    const th = make("th", "", d.toLocaleDateString(locale, { weekday: "short" }).slice(0, 2));
    th.scope = "col";
    th.abbr = d.toLocaleDateString(locale, { weekday: "long" });
    th.setAttribute("aria-label", th.abbr);
    head.append(th);
  }
  const thead = make("thead");
  thead.ariaHidden = "true";
  thead.append(head);
  const body = make("tbody");
  const last = new Date(v.month.getFullYear(), v.month.getMonth() + 1, 0);
  const inMonth = (s) => day(s) && monthNo(day(s)) === monthNo(v.month);
  const able = (s) => inMonth(s) && !shutDay(el, day(s));
  let tab = [v.focus, ...values, today].find(able);
  for (let d = v.month; !tab && d <= last; d = add(d, 1)) if (!shutDay(el, d)) tab = iso(d);
  const [from, to] = values;
  for (let row = first; row <= last; row = add(row, 7)) {
    const tr = make("tr");
    for (let i = 0; i < 7; i++) {
      const d = add(row, i);
      const s = iso(d);
      const outside = d.getMonth() !== v.month.getMonth();
      const chosen =
        model.mode === "range"
          ? Boolean(from) && (to ? s >= from && s <= to : s === from)
          : values.includes(s);
      const td = make("td");
      td.setAttribute("role", "gridcell");
      if (chosen) td.ariaSelected = "true";
      if (outside) td.dataset.outside = "";
      if (s === today) td.dataset.today = "";
      if (chosen) {
        const ends = model.mode === "range" && (s === from || s === to);
        td.dataset.selected =
          model.mode !== "range" ? "" : !ends ? "middle" : s === from ? "start" : "end";
        if (model.mode === "range" && from === to) td.dataset.selected = "start end";
      }
      const b = press("");
      b.textContent = d.getDate();
      b.dataset.day = s;
      b.tabIndex = s === tab && !outside ? 0 : -1;
      b.disabled = Boolean(shutDay(el, d));
      const long = d.toLocaleDateString(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      b.setAttribute(
        "aria-label",
        `${s === today ? words.today : ""}${long}${chosen ? words.selected : ""}`,
      );
      td.append(b);
      tr.append(td);
    }
    body.append(tr);
  }
  table.append(thead, body);
  const grid = root.querySelector(".pd-calendar-grid");
  const had = grid.contains(document.activeElement);
  grid.replaceChildren(table);
  if (had) grid.querySelector(`[data-day="${v.focus}"]`)?.focus({ preventScroll: true });
  if (was !== undefined && was !== monthNo(v.month)) {
    const far = number(grid, "--m-slide") * (monthNo(v.month) < was ? -1 : 1);
    play(
      grid,
      { opacity: [0, 1], transform: [`translateX(${far}px)`, "none"] },
      "--m-pop",
      "--ease",
    );
  }
}
function setCalendar(el) {
  if (!models.has(el)) {
    // The calendar of a date picker gets its values from there.
    if (el.closest(".pd-date")) return;
    models.set(el, own(el));
    for (const i of el.querySelectorAll(":scope > input")) {
      i.tabIndex = -1;
      i.ariaHidden = "true";
    }
    el.dataset.ready = "";
  }
  drawCalendar(el);
}
function chooseDay(el, s) {
  const model = models.get(el);
  const v = viewOf(el, model);
  v.focus = s;
  const values = model.get();
  let next;
  if (model.mode === "range") next = range(values, s);
  else if (model.mode === "multiple")
    next = values.includes(s)
      ? values.filter((x) => x !== s)
      : [...values, s].sort((a, b) => a.localeCompare(b));
  else next = values[0] === s ? [] : [s];
  const d = day(s);
  if (monthNo(d) !== monthNo(v.month)) v.month = new Date(d.getFullYear(), d.getMonth(), 1);
  model.set(next);
  drawCalendar(el);
  el.querySelector(`.pd-calendar-grid [data-day="${s}"]`)?.focus({
    preventScroll: true,
    focusVisible: keys,
  });
  tell(model.box, "pd:change", { value: model.mode === "single" ? (next[0] ?? "") : next });
}
on("click", (e) => {
  const el = up(e, ".pd-calendar");
  if (!el || !models.has(el)) return;
  const b = up(e, "button[data-day]");
  if (b) return chooseDay(el, b.dataset.day);
  const s = up(e, "button[data-step]");
  if (!s || off(s)) return;
  const v = viewOf(el, models.get(el));
  v.month = months(v.month, Number(s.dataset.step));
  drawCalendar(el);
});
on("keydown", (e) => {
  const b = up(e, ".pd-calendar button[data-day]");
  const el = b?.closest(".pd-calendar");
  if (!b || !models.has(el)) return;
  const d = day(b.dataset.day);
  const week = (d.getDay() + 6) % 7;
  const ways = {
    ArrowLeft: [add(d, -1), -1],
    ArrowRight: [add(d, 1), 1],
    ArrowUp: [add(d, -7), -7],
    ArrowDown: [add(d, 7), 7],
    Home: [add(d, -week), 1],
    End: [add(d, 6 - week), -1],
    PageUp: [months(d, e.shiftKey ? -12 : -1), -1],
    PageDown: [months(d, e.shiftKey ? 12 : 1), 1],
  };
  if (!ways[e.key]) return;
  e.preventDefault();
  let [to, by] = ways[e.key];
  // Over days that can't be chosen, the same way, but not for ever.
  for (let i = 0; i < 366 && shutDay(el, to); i++) to = add(to, by);
  if (shutDay(el, to)) return;
  const v = viewOf(el, models.get(el));
  v.focus = iso(to);
  if (monthNo(to) !== monthNo(v.month)) v.month = new Date(to.getFullYear(), to.getMonth(), 1);
  drawCalendar(el);
  el.querySelector(`.pd-calendar-grid [data-day="${v.focus}"]`)?.focus();
});
on("change", (e) => {
  const el = e.target.closest?.(".pd-calendar");
  if (el) drawCalendar(el);
});
SET.push([".pd-calendar", setCalendar]);
WATCH.push("data-month", "data-min", "data-max", "data-disabled", "data-disabled-weekdays");

// ---- Date picker: the date inputs stay and keep the values, a button and a calendar take their place
const inputsOf = (box) => [...box.querySelectorAll(":scope > input")];
const shownDay = (box, s) =>
  day(s).toLocaleDateString(localeOf(box), { day: "numeric", month: "short", year: "numeric" });
function setDate(box) {
  const inputs = inputsOf(box);
  if (!inputs.length) return;
  const isRange = "range" in box.dataset;
  let trigger = box.querySelector(":scope > .pd-date-trigger");
  let pop = box.querySelector(":scope > .pd-popover");
  if (!trigger || !pop) {
    trigger?.remove();
    pop?.remove();
    pop = make("div", "pd-popover pd-date-pop");
    pop.popover = "auto";
    pop.dataset.align = "start";
    idOf(pop);
    trigger = press("pd-date-trigger");
    trigger.setAttribute("popovertarget", pop.id);
    trigger.setAttribute("aria-haspopup", "dialog");
    idOf(trigger);
    trigger.append(icon("calendar"), make("span", "pd-date-text"));
    const calendar = make("div", "pd-calendar");
    for (const k of ["locale", "min", "max", "disabled", "disabledWeekdays"])
      if (box.dataset[k] !== undefined) calendar.dataset[k] = box.dataset[k];
    if (!calendar.dataset.min && inputs[0].min) calendar.dataset.min = inputs[0].min;
    if (!calendar.dataset.max && inputs.at(-1).max) calendar.dataset.max = inputs.at(-1).max;
    if (isRange) {
      const side = make("div", "pd-date-presets");
      const list = (box.dataset.presets ?? "7,30,90").split(",").filter((n) => Number(n) > 0);
      for (const n of list) {
        const b = press("pd-button", null);
        Object.assign(b.dataset, { variant: "ghost", size: "sm", days: n });
        b.textContent = words.lastDays(Number(n));
        side.append(b);
      }
      const clear = press("pd-button pd-date-clear");
      Object.assign(clear.dataset, { variant: "ghost", size: "sm" });
      clear.textContent = words.clear;
      side.append(clear);
      pop.append(side);
      pop.dataset.range = "";
    }
    pop.append(calendar);
    box.append(trigger, pop);
    models.set(calendar, {
      mode: isRange ? "range" : "single",
      box,
      get: () => inputsOf(box).map((i) => i.value),
      set: (all) => {
        const changed = inputsOf(box).filter((i, k) => {
          const v = all[k] ?? "";
          if (i.value === v) return false;
          i.value = v;
          return true;
        });
        paintDate(box);
        changed.forEach((i) => send(i));
        if (!isRange) {
          pop.hidePopover();
          trigger.focus();
        }
      },
    });
    for (const i of inputs) {
      i.tabIndex = -1;
      i.ariaHidden = "true";
    }
    box.dataset.ready = "";
  }
  paintDate(box);
  drawCalendar(pop.querySelector(".pd-calendar"));
}
function paintDate(box) {
  const inputs = inputsOf(box);
  const trigger = box.querySelector(":scope > .pd-date-trigger");
  const pop = box.querySelector(":scope > .pd-popover");
  if (!trigger || !pop) return;
  const isRange = "range" in box.dataset;
  const [from, to] = inputs.map((i) => i.value);
  const text = !from
    ? ""
    : isRange
      ? `${shownDay(box, from)} \u2013 ${to ? shownDay(box, to) : "\u2026"}`
      : shownDay(box, from);
  const placeholder = box.dataset.placeholder ?? (isRange ? words.chooseDates : words.chooseDate);
  const words_ = trigger.querySelector(".pd-date-text");
  if (words_.textContent !== (text || placeholder)) words_.textContent = text || placeholder;
  words_.toggleAttribute("data-none", !text);
  const label = box.closest(".pd-field")?.querySelector("label.pd-label");
  const name = box.dataset.label ?? label?.childNodes[0]?.textContent.trim();
  if (label) put(label, "for", trigger.id);
  if (name) put(trigger, "aria-label", `${name}: ${text || placeholder}`);
  put(pop, "aria-label", name ?? words.calendar);
  shutOff(trigger, inputs[0].disabled);
  for (const a of ["aria-invalid", "aria-describedby"]) {
    const v = inputs[0].getAttribute(a);
    if (v === null) trigger.removeAttribute(a);
    else put(trigger, a, v);
  }
  const clear = pop.querySelector(".pd-date-clear");
  if (clear) shutOff(clear, !from);
}
on("click", (e) => {
  const b = up(e, ".pd-date-presets button");
  const box = b?.closest(".pd-date");
  if (!box) return;
  const calendar = box.querySelector(".pd-calendar");
  const to = new Date();
  const all = b.dataset.days ? [iso(add(to, 1 - Number(b.dataset.days))), iso(to)] : [];
  const v = viewOf(calendar, models.get(calendar));
  const first = day(all[0]);
  if (first) v.month = new Date(first.getFullYear(), first.getMonth(), 1);
  models.get(calendar).set(all);
  drawCalendar(calendar);
  tell(box, "pd:change", { value: all });
});
on(
  "beforetoggle",
  (e) => {
    if (!e.target.matches(".pd-date-pop") || e.newState !== "open") return;
    const calendar = e.target.querySelector(".pd-calendar");
    views.delete(calendar);
    drawCalendar(calendar);
  },
  true,
);
on(
  "toggle",
  (e) => {
    // As react-day-picker with autoFocus: on the chosen day, or today.
    if (e.target.matches(".pd-date-pop") && e.newState === "open")
      e.target.querySelector('.pd-calendar [tabindex="0"]')?.focus({ preventScroll: true });
  },
  true,
);
on("focusin", (e) => {
  // The browser or a label sends the focus to the hidden input: the button is what shows.
  if (e.target.matches?.(".pd-date[data-ready] > input"))
    e.target.parentElement.querySelector(":scope > .pd-date-trigger")?.focus();
});
on("change", (e) => {
  const box = e.target.parentElement?.matches(".pd-date") && e.target.parentElement;
  if (box) setDate(box);
});
on("reset", (e) =>
  setTimeout(() => {
    for (const box of e.target.querySelectorAll(".pd-date")) setDate(box);
    for (const el of e.target.querySelectorAll(".pd-calendar")) drawCalendar(el);
  }),
);
SET.push([".pd-date", setDate]);

// ---- Colour picker: hue and saturation, brightness, the digits and ready colours, over <input type="color">
const pickers = new WeakMap();
const hexOf = (text) => {
  const raw = text.trim().replace(/^#/, "").toLowerCase();
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/.test(raw)) return null;
  return `#${raw.length === 3 ? raw.replaceAll(/./g, "$&$&") : raw}`;
};
const hsvHex = ({ h, s, v }) => {
  const part = (n) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))))
      .toString(16)
      .padStart(2, "0");
  };
  return `#${part(5)}${part(3)}${part(1)}`;
};
const hexHsv = (hex) => {
  const n = Number.parseInt((hexOf(hex) ?? "#000000").slice(1), 16);
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const v = Math.max(r, g, b);
  const d = v - Math.min(r, g, b);
  const h = !d ? 0 : v === r ? (g - b) / d : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: v ? d / v : 0, v };
};
const within = (n, high) => Math.min(high, Math.max(0, n));
const valueOf_ = (box) => box.querySelector(":scope > input[type=color]");
function hsvOf(box) {
  const hex = valueOf_(box).value;
  let hsv = pickers.get(box);
  // Grey and black have no hue of their own. The one that was chosen is kept while the colour stays the same.
  if (!hsv || hsvHex(hsv) !== hex) pickers.set(box, (hsv = hexHsv(hex)));
  return hsv;
}
const disabled_ = (box) => valueOf_(box).disabled;
function setColor(box) {
  const input = valueOf_(box);
  if (!input) return;
  const parts = (box.dataset.parts ?? "area brightness hex").split(" ");
  const before = box.querySelector(":scope > .pd-color-swatches");
  const put_ = (el) => box.insertBefore(el, before);
  if (parts.includes("area") && !box.querySelector(":scope > .pd-color-area")) {
    const area = make("div", "pd-color-area");
    area.setAttribute("role", "slider");
    area.setAttribute("aria-label", words.area);
    area.setAttribute("aria-roledescription", words.areaKind);
    area.setAttribute("aria-valuemin", "0");
    area.setAttribute("aria-valuemax", "359");
    const hue = make("span", "pd-color-hue");
    const thumb = make("span", "pd-color-thumb");
    hue.ariaHidden = thumb.ariaHidden = "true";
    area.append(hue, thumb);
    put_(area);
  }
  if (parts.includes("brightness") && !box.querySelector(":scope > .pd-color-bright")) {
    // The slider of the library, which draws its own line.
    const row = make("div", "pd-slider pd-color-bright");
    const label = make("label", "pd-slider-label", words.brightness);
    const out = make("output", "pd-slider-value");
    const control = make("div", "pd-slider-control");
    const range_ = make("input", "pd-slider-input");
    Object.assign(range_, { type: "range", min: 0, max: 100, step: 1 });
    label.htmlFor = idOf(range_);
    control.append(range_);
    row.append(label, out, control);
    put_(row);
  }
  if (parts.includes("hex") && !box.querySelector(":scope > .pd-color-hex")) {
    const row = make("div", "pd-color-hex");
    const preview = make("span", "pd-color-preview");
    preview.ariaHidden = "true";
    const text = make("input", "pd-input");
    Object.assign(text, {
      type: "text",
      spellcheck: false,
      autocapitalize: "off",
      autocomplete: "off",
      maxLength: 7,
    });
    text.setAttribute("aria-label", words.hex);
    row.append(preview, text);
    put_(row);
  }
  const swatches = box.querySelector(":scope > .pd-color-swatches");
  if (swatches) {
    give(swatches, "role", "radiogroup");
    for (const b of swatches.querySelectorAll(".pd-swatch")) give(b, "role", "radio");
  }
  give(box, "data-ready", "");
  input.tabIndex = -1;
  input.ariaHidden = "true";
  paintColor(box);
}
function paintColor(box) {
  const input = valueOf_(box);
  const hsv = hsvOf(box);
  const hex = input.value;
  const no = disabled_(box);
  box.toggleAttribute("data-disabled", no);
  const area = box.querySelector(":scope > .pd-color-area");
  if (area) {
    const [h, s] = [Math.round(hsv.h), Math.round(hsv.s * 100)];
    put(area, "aria-valuenow", String(h));
    put(area, "aria-valuetext", words.areaValue(h, s, hex));
    put(area, "tabindex", no ? "-1" : "0");
    put(area, "aria-disabled", String(no));
    const thumb = area.querySelector(".pd-color-thumb");
    thumb.style.left = `${(hsv.h / 359) * 100}%`;
    thumb.style.top = `${(1 - hsv.s) * 100}%`;
    thumb.style.backgroundColor = hex;
  }
  const bright = box.querySelector(":scope > .pd-color-bright");
  if (bright) {
    const v = Math.round(hsv.v * 100);
    const range_ = bright.querySelector("input");
    range_.value = v;
    shutOff(range_, no);
    bright.style.setProperty("--pd-hi", v / 100);
    say(bright.querySelector("output"), v);
  }
  const preview = box.querySelector(".pd-color-preview");
  if (preview) preview.style.backgroundColor = hex;
  const text = box.querySelector(".pd-color-hex input");
  if (text) {
    // What is typed counts for the colour it was typed over.
    if (text.dataset.over !== hex) {
      text.value = hex;
      text.removeAttribute("aria-invalid");
    }
    text.dataset.over = hex;
    shutOff(text, no);
  }
  const swatches = [...box.querySelectorAll(".pd-swatch")];
  const chosen = swatches.find((b) => hexOf(b.dataset.color ?? "") === hex);
  for (const b of swatches) {
    put(b, "aria-checked", String(b === chosen));
    b.tabIndex = b === (chosen ?? swatches[0]) ? 0 : -1;
    shutOff(b, no);
  }
}
function pickColor(box, next) {
  if (disabled_(box)) return;
  const input = valueOf_(box);
  const to = typeof next === "string" ? hexHsv(next) : { ...hsvOf(box), ...next };
  const hex = hsvHex(to);
  const changed = hex !== input.value;
  pickers.set(box, to);
  input.value = hex;
  paintColor(box);
  if (!changed) return;
  send(input);
  tell(box, "pd:change", { value: hex });
}
const pointed = (area, e) => {
  const r = area.getBoundingClientRect();
  if (r.width && r.height)
    pickColor(area.parentElement, {
      h: Math.round(within((e.clientX - r.left) / r.width, 1) * 359),
      s: 1 - within((e.clientY - r.top) / r.height, 1),
    });
};
on("pointerdown", (e) => {
  const area = up(e, ".pd-color-area");
  if (!area || e.button !== 0 || area.getAttribute("aria-disabled") === "true") return;
  e.preventDefault();
  area.focus();
  area.setPointerCapture?.(e.pointerId);
  pointed(area, e);
});
on("pointermove", (e) => {
  const area = up(e, ".pd-color-area");
  if (area?.hasPointerCapture?.(e.pointerId)) pointed(area, e);
});
on("keydown", (e) => {
  const box = up(e, ".pd-color");
  if (!box) return;
  const swatch = up(e, ".pd-swatch");
  if (swatch) {
    const all = [...box.querySelectorAll(".pd-swatch")];
    const way = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!way) return;
    e.preventDefault();
    const to = all[(all.indexOf(swatch) + way + all.length) % all.length];
    to.focus();
    return pickColor(box, to.dataset.color);
  }
  if (up(e, ".pd-color-area")) {
    const hsv = hsvOf(box);
    const by = e.shiftKey ? 10 : 1;
    const [h, s] = [Math.round(hsv.h), Math.round(hsv.s * 100)];
    const to = {
      ArrowLeft: { h: within(h - by, 359) },
      ArrowRight: { h: within(h + by, 359) },
      ArrowUp: { s: within(s + by, 100) / 100 },
      ArrowDown: { s: within(s - by, 100) / 100 },
      PageUp: { s: within(s + 10, 100) / 100 },
      PageDown: { s: within(s - 10, 100) / 100 },
      Home: { h: 0 },
      End: { h: 359 },
    }[e.key];
    if (!to) return;
    e.preventDefault();
    return pickColor(box, to);
  }
  const text = e.target.matches(".pd-color-hex input") && e.target;
  if (!text) return;
  if (e.key === "Enter") {
    e.preventDefault();
    typedColor(text);
  } else if (e.key === "Escape" && text.value !== text.dataset.over) {
    e.preventDefault();
    e.stopPropagation();
    text.value = text.dataset.over;
    text.removeAttribute("aria-invalid");
  }
});
function typedColor(text) {
  const box = text.closest(".pd-color");
  const next = hexOf(text.value);
  if (!next) return text.setAttribute("aria-invalid", "true");
  text.removeAttribute("aria-invalid");
  text.dataset.over = "";
  pickColor(box, next);
}
on("input", (e) => {
  const box = up(e, ".pd-color");
  if (!box) return;
  const t = e.target;
  if (t.matches(".pd-color-bright input")) return pickColor(box, { v: Number(t.value) / 100 });
  if (!t.matches(".pd-color-hex input")) return;
  t.removeAttribute("aria-invalid");
  // Six digits are a whole colour. Three may be the start of six, so they wait for enter.
  if (/^#?[\da-f]{6}$/i.test(t.value.trim())) {
    const typed = t.value;
    pickColor(box, hexOf(typed));
    t.value = typed;
    t.dataset.over = valueOf_(box).value;
  }
});
on("focusout", (e) => {
  const t = e.target.matches?.(".pd-color-hex input") && e.target;
  if (t && t.value !== t.dataset.over) typedColor(t);
});
on("click", (e) => {
  const b = up(e, ".pd-color .pd-swatch");
  if (b) pickColor(b.closest(".pd-color"), b.dataset.color);
});
on("change", (e) => {
  const box = e.target.parentElement?.matches(".pd-color") && e.target.parentElement;
  if (box) paintColor(box);
});
on("reset", (e) =>
  setTimeout(() => {
    for (const box of e.target.querySelectorAll(".pd-color")) setColor(box);
  }),
);
SET.push([".pd-color", setColor]);

// ---- Forms: the errors of a server, or of your own check, on the fields with those names
const focusWrong = (form) => {
  const wrong_ = [...form.querySelectorAll('[aria-invalid="true"]')].filter((c) =>
    c.matches(CONTROL),
  );
  wrong_[0]?.focus();
  return wrong_;
};
function errors(form, all = {}) {
  const f = typeof form === "string" ? byId(form) : form;
  if (!f) return;
  for (const c of f.elements) {
    const error = c.matches(CONTROL) && errorOf(c);
    if (!error || !c.name) continue;
    const text = all[c.name];
    if (!text) {
      if (error.dataset.server) {
        delete error.dataset.server;
        c.removeAttribute("aria-invalid");
        link(c, error, false);
      }
      continue;
    }
    error.textContent = text;
    error.dataset.server = "1";
    // The browser's own words take its place when the field is wrong in another way later.
    error.dataset.own = "1";
    c.setAttribute("aria-invalid", "true");
    link(c, error);
    shake(c);
  }
  focusWrong(f);
}
api.errors = errors;
// Words for each kind of mistake on the error itself, as the `match` of a React field error.
on(
  "invalid",
  (e) => {
    const c = e.target;
    const error = errorOf(c);
    if (!error) return;
    const kind = [
      "valueMissing",
      "typeMismatch",
      "patternMismatch",
      "tooShort",
      "tooLong",
      "rangeUnderflow",
      "rangeOverflow",
      "stepMismatch",
      "customError",
    ].find((k) => c.validity[k]);
    const text = kind && error.dataset[kind];
    if (text) error.textContent = text;
  },
  true,
);
const seenForms = new WeakSet();
function setForm(form) {
  if (seenForms.has(form)) return;
  seenForms.add(form);
  // A server sent the form back with its errors: the first one wrong gets the focus, and all of them shake.
  if (document.activeElement && document.activeElement !== document.body) return;
  requestAnimationFrame(() => {
    if (document.activeElement && document.activeElement !== document.body) return;
    focusWrong(form).forEach(shake);
  });
}
SET.push([".pd-form", setForm]);

// ---- The line of a file that is on its way
function setBar(bar) {
  const at = Number(bar.getAttribute("aria-valuenow"));
  bar.style.setProperty("--pd-value", within(at, 100));
  const under = bar.parentElement.querySelector(".pd-file-item-under");
  if (under && /^\d+%/.test(under.textContent)) {
    const next = under.textContent.replace(/^\d+%/, `${Math.round(at)}%`);
    if (next !== under.textContent) under.textContent = next;
  }
}
SET.push([".pd-file-bar", setBar]);
