// ---- Copy buttons: a tick or a cross, and words for who can't see them
const presses = new WeakMap();
Object.assign(words, { copied: "Copied", copyFailed: "Could not copy" });
function said(b) {
  let s = b.nextElementSibling;
  if (!s?.matches('[role="status"]')) {
    s = make("span", "pd-sr-only");
    s.role = "status";
    b.after(s);
  }
  return s;
}
async function copy(b) {
  const p = presses.get(b) ?? { n: 0 };
  presses.set(b, p);
  const mine = ++p.n;
  clearTimeout(p.timer);
  const status = said(b);
  // Emptied first, so that the same words are read again.
  status.textContent = "";
  b.removeAttribute("data-state");
  let end = "done";
  try {
    const { copy: text, copyFrom } = b.dataset;
    const from = copyFrom && document.querySelector(copyFrom);
    const value_ = from ? (from.value ?? from.textContent) : text;
    if (value_ === undefined) throw new Error("There is nothing to copy");
    await navigator.clipboard.writeText(value_);
    if (mine !== p.n) return;
    tell(b, "pd:copy", { text: value_ });
  } catch (error) {
    if (mine !== p.n) return;
    end = "error";
    tell(b, "pd:copy-error", { error });
  }
  b.dataset.state = end;
  status.textContent =
    end === "done" ? (b.dataset.copied ?? words.copied) : (b.dataset.failed ?? words.copyFailed);
  p.timer = setTimeout(
    () => {
      b.removeAttribute("data-state");
      status.textContent = "";
    },
    Number(b.dataset.rest ?? 1600),
  );
}
on("click", (e) => {
  const b = up(e, ".pd-copy");
  if (b && !off(b)) void copy(b);
});

const rest = (el, yes) => el.disabled !== yes && (el.disabled = yes);

// ---- A mark that goes to the chosen one of a row
const markAt = (box, el) => {
  if (!el?.offsetWidth) return delete box.dataset.glides;
  const first = !("glides" in box.dataset);
  box.toggleAttribute("data-still", first);
  for (const [name, n] of [
    ["--pd-x", el.offsetLeft],
    ["--pd-y", el.offsetTop],
    ["--pd-w", el.offsetWidth],
    ["--pd-h", el.offsetHeight],
  ])
    box.style.setProperty(name, `${n}px`);
  put(box, "data-glides", "");
};
const resized =
  "ResizeObserver" in window &&
  new ResizeObserver((all) => {
    for (const { target } of all) {
      delete target.dataset.glides;
      if (target.matches(".pd-theme-switcher")) markTheme(target);
      else markPlace(target);
    }
  });

// ---- Theme switchers. With data-paint the page wears the choice, keeps it, and follows the computer on "system"
const THEME = "paradise-theme";
const darkly = matchMedia("(prefers-color-scheme: dark)");
const modeOf = (theme) => (theme === "system" ? (darkly.matches ? "dark" : "light") : theme);
const keptTheme = () => {
  try {
    return localStorage.getItem(THEME);
  } catch {
    return null;
  }
};
const painters = () => document.querySelectorAll(".pd-theme-switcher[data-paint]");
const chosenTheme = (box) => box.querySelector("input:checked")?.value;
const markTheme = (box) => markAt(box, box.querySelector("input:checked")?.parentElement);
function checkTheme(box, theme) {
  const input = box.querySelector(`input[value="${CSS.escape(theme)}"]`);
  if (!input || input.checked) return;
  input.checked = true;
  markTheme(box);
}
function paint(theme) {
  try {
    localStorage.setItem(THEME, theme);
  } catch {
    // A private window keeps nothing.
  }
  for (const box of painters()) checkTheme(box, theme);
  if (wearing().mode !== modeOf(theme)) look({ mode: modeOf(theme) });
}
const ready = new WeakSet();
function setThemes(box) {
  if (resized) resized.observe(box);
  if (!ready.has(box) && box.hasAttribute("data-paint")) {
    ready.add(box);
    // What was chosen before wins; without that, "system" counts only when nobody chose light or dark by hand.
    const theme = keptTheme() ?? (saved().mode ? wearing().mode : chosenTheme(box));
    if (theme) {
      checkTheme(box, theme);
      if (wearing().mode !== modeOf(theme)) look({ mode: modeOf(theme) });
    }
  }
  markTheme(box);
}
on("change", (e) => {
  const box = up(e, ".pd-theme-switcher");
  if (!box) return;
  const theme = e.target.value;
  markTheme(box);
  if (box.hasAttribute("data-paint")) paint(theme);
  tell(box, "pd:change", { value: theme, mode: modeOf(theme) });
});
darkly.addEventListener("change", () => {
  const theme = painters().length ? (keptTheme() ?? "system") : null;
  if (theme === "system") look({ mode: modeOf(theme) });
});
// A button for dark mode beside it says something else: then that is the choice.
on("pd:look", () => {
  const theme = painters().length && keptTheme();
  const { mode } = wearing();
  if (theme && modeOf(theme) !== mode) paint(mode);
});

// ---- Bottom bars: the ground goes to the place you are at
const markPlace = (row) => markAt(row, row.querySelector('[aria-current="page"]'));
function setBottomBar(row) {
  if (resized) resized.observe(row);
  markPlace(row);
}
// A page of one piece with places behind "#": the mark goes along. Other links load their page, or your router says where.
on("click", (e) => {
  const a = up(e, '.pd-bottom-bar-item[href^="#"]');
  if (!a || e.defaultPrevented) return;
  for (const x of a.parentElement.querySelectorAll(".pd-bottom-bar-item"))
    if (x === a) x.setAttribute("aria-current", "page");
    else x.removeAttribute("aria-current");
  markPlace(a.parentElement);
});

// ---- Save bars: clean, unsaved, saving, saved, failed
Object.assign(words, {
  saveUnsaved: "You have unsaved changes",
  saveSaving: "Saving",
  saveSaved: "Saved",
  saveFailed: "Could not save. Your changes are still here",
  saveRetry: "Try again",
});
const SAID = {
  unsaved: "saveUnsaved",
  saving: "saveSaving",
  saved: "saveSaved",
  failed: "saveFailed",
};
const bars = new WeakMap();
/** The form a bar with data-watch follows: the one it is in, or the one it names. */
const formOf = (bar) => byId(bar.dataset.watch) ?? bar.closest("form");
const fields = (form) =>
  [...form.elements].filter((x) => x.matches("input, select, textarea") && x.type !== "hidden");
const differs = (x) => {
  if (x.matches("select")) {
    const all = [...x.options];
    // Without a selected one the browser shows the first, and that is no change.
    if (!x.multiple && !all.some((o) => o.defaultSelected)) return x.selectedIndex > 0;
    return all.some((o) => o.selected !== o.defaultSelected);
  }
  if (x.type === "checkbox" || x.type === "radio") return x.checked !== x.defaultChecked;
  return x.value !== x.defaultValue;
};
/** What is saved now is what a change is measured from. */
const keep = (x) => {
  if (x.matches("select")) for (const o of x.options) o.defaultSelected = o.selected;
  else if (x.type === "checkbox" || x.type === "radio") x.defaultChecked = x.checked;
  else if (x.type !== "file") x.defaultValue = x.value;
};
function setSaveBar(bar) {
  const known = bars.get(bar);
  const watch = "watch" in bar.dataset && formOf(bar);
  if (!known && watch && (bar.dataset.state ?? "clean") === "clean")
    bar.dataset.state = fields(watch).some(differs) ? "unsaved" : "clean";
  const { state } = bar.dataset;
  const box = bar.querySelector(".pd-save-bar-box");
  if (!state || !box) return;
  const key = `${state}|${bar.dataset[state] ?? ""}`;
  const status = bar.querySelector(':scope > [role="status"]');
  const text = box.querySelector(".pd-save-bar-text");
  const save = box.querySelector(".pd-save");
  const discard = box.querySelector(".pd-discard");
  const words_ = state === "clean" ? "" : (bar.dataset[state] ?? words[SAID[state]]);
  if (status && status.textContent !== words_) status.textContent = words_;
  // What goes away keeps its last words on the way out.
  if (state !== "clean") {
    const line = text?.querySelector("span:not(.pd-icon)");
    if (line && line.textContent !== words_) line.textContent = words_;
    const name = { failed: "alert-triangle", saved: "check" }[state];
    let icon = text?.querySelector(".pd-icon");
    if (name && text) {
      if (!icon) {
        icon = make("span", "pd-icon");
        icon.ariaHidden = "true";
        text.prepend(icon);
      }
      put(icon, "data-icon", name);
    } else icon?.remove();
    if (save) {
      const label = save.querySelector("span:not(.pd-icon)") ?? save;
      save.dataset.label ??= label.textContent.trim();
      const now = state === "failed" ? (save.dataset.retry ?? words.saveRetry) : save.dataset.label;
      if (label.textContent.trim() !== now) label.textContent = now;
      if (state === "saving") put(save, "aria-busy", "true");
      else save.removeAttribute("aria-busy");
      if (state === "saved") put(save, "data-state", "done");
      else save.removeAttribute("data-state");
    }
    // Written only when it differs: "disabled" is watched, and the same value again would call this again.
    if (discard) rest(discard, state === "saving" || state === "saved");
  }
  bars.set(bar, { key, state });
  if (state === "saved" && known?.state !== "saved" && watch) fields(watch).forEach(keep);
  if (!known || known.state === state) return;
  if ((known.state === "clean") !== (state === "clean")) showBar(bar, box, state !== "clean");
}
const runs = new WeakMap();
function showBar(bar, box, shown) {
  runs.get(box)?.cancel();
  box.toggleAttribute("data-leaving", !shown);
  if (!shown && box.contains(document.activeElement)) {
    const all = [...document.querySelectorAll(CAN)].filter(
      (x) => !box.contains(x) && x.checkVisibility?.() !== false && !x.closest("[inert]"),
    );
    const before = (x) => box.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_PRECEDING;
    (all.findLast(before) ?? all[0])?.focus({ preventScroll: true });
  }
  const full = { height: `${box.offsetHeight}px`, opacity: 1 };
  const shut = { height: "0px", paddingTop: 0, paddingBottom: 0, opacity: 0 };
  box.style.overflow = "clip";
  const run = play(box, shown ? [shut, full] : [full, shut], "--m-glide", "--ease-glide", {
    times: shown ? 1 : 0.75,
  });
  const done = () => {
    if (run && runs.get(box) !== run) return;
    box.style.overflow = "";
    box.removeAttribute("data-leaving");
  };
  if (!run) return done();
  runs.set(box, run);
  run.onfinish = done;
}
const saveBar = (what, state, message) => {
  const bar = typeof what === "string" ? byId(what) : what;
  if (!bar) return;
  if (message === undefined) delete bar.dataset[state];
  else bar.dataset[state] = message;
  bar.dataset.state = state;
  setSaveBar(bar);
};
const changedForm = (e) => {
  for (const bar of document.querySelectorAll(".pd-save-bar[data-watch]")) {
    const form = formOf(bar);
    if (!form || (e.target.form !== form && e.target !== form)) continue;
    if (bar.dataset.state === "saving") continue;
    saveBar(bar, fields(form).some(differs) ? "unsaved" : "clean");
  }
};
on("input", changedForm);
on("change", changedForm);
on("reset", (e) => setTimeout(() => changedForm(e)));
on("submit", (e) => {
  if (e.defaultPrevented) return;
  for (const bar of document.querySelectorAll(".pd-save-bar[data-watch]"))
    if (formOf(bar) === e.target) saveBar(bar, "saving");
});
on("click", (e) => {
  const b = up(e, ".pd-save-bar :is(.pd-save, .pd-discard)");
  const bar = b?.closest(".pd-save-bar");
  if (!bar || off(b)) return;
  const saves = b.matches(".pd-save");
  if (saves && bar.dataset.state === "saved") return e.preventDefault();
  if (!tell(bar, saves ? "pd:save" : "pd:discard")) e.preventDefault();
});
api.saveBar = saveBar;

// ---- Filter bars: chips that go, a menu of what can still be chosen, and a button that takes them all
Object.assign(words, { removeFilter: (name, v) => `Remove filter ${name}: ${v}` });
const chipsOf = (bar) => [...bar.querySelectorAll(".pd-filter-chip:not([data-leaving])")];
const choicesOf = (bar) => [...bar.querySelectorAll(".pd-menu-item[data-filter-name]")];
const sameFilter = (a, b) =>
  a.dataset.filterName === b.dataset.filterName && a.dataset.filterValue === b.dataset.filterValue;
const addOf = (bar) => bar.querySelector(".pd-filter-add");
/** What is on is not offered, and with nothing left to offer the button rests. */
function setFilters(bar) {
  const chips = chipsOf(bar);
  const choices = choicesOf(bar);
  for (const c of choices) {
    const there = chips.some((x) => sameFilter(x, c));
    if (c.hidden !== there) c.hidden = there;
    if (c.disabled !== there) c.disabled = there;
  }
  const add = addOf(bar);
  if (add && choices.length)
    rest(
      add,
      choices.every((c) => c.disabled),
    );
  const clear = bar.querySelector(".pd-filter-clear");
  if (clear && clear.hidden === chips.length > 0) clear.hidden = !chips.length;
}
const changedFilters = (bar) => {
  setFilters(bar);
  tell(bar, "pd:change", {
    filters: chipsOf(bar).map((c) => ({
      name: c.dataset.filterName,
      value: c.dataset.filterValue,
    })),
  });
};
/** Its value is not sent any more, and it does not count, also on the way out. */
const leaving = (chip) => {
  chip.dataset.leaving = "";
  for (const x of chip.querySelectorAll("input")) x.remove();
};
/** The tags take one away themselves; all of them together close here. */
const shut = (chip) => {
  const gap = Number.parseFloat(getComputedStyle(chip.parentElement).columnGap) || 0;
  const from = { width: `${chip.offsetWidth}px`, marginRight: "0px", opacity: 1 };
  const to = {
    width: "0px",
    paddingLeft: 0,
    paddingRight: 0,
    marginRight: `${-gap}px`,
    opacity: 0,
  };
  leaving(chip);
  chip.inert = true;
  chip.dataset.moving = "";
  const run = play(chip, [from, to], "--m-glide", "--ease-glide", { times: 0.75 });
  if (run) run.onfinish = run.oncancel = () => chip.remove();
  else chip.remove();
};
// A chip is a tag: the list takes it away and brings new ones in. Here only what follows from that.
on("pd:remove", (e) => {
  const chip = up(e, ".pd-filter-chip");
  const bar = chip?.closest(".pd-filter-bar");
  if (!bar) return;
  const had = chip.contains(document.activeElement);
  // After every listener had its chance to say no.
  queueMicrotask(() => {
    if (e.defaultPrevented) return;
    leaving(chip);
    changedFilters(bar);
    if (
      had &&
      (!document.activeElement ||
        document.activeElement === document.body ||
        chip.contains(document.activeElement))
    )
      addOf(bar)?.focus({ preventScroll: true });
  });
});
function addChip(bar, choice) {
  let list_ = bar.querySelector(".pd-tag-list");
  if (!list_) {
    list_ = make("div", "pd-tag-list");
    bar.prepend(list_);
  }
  const { filterName: name, filterValue: v } = choice.dataset;
  const chip = make("span", "pd-tag pd-filter-chip");
  Object.assign(chip.dataset, { filterName: name, filterValue: v });
  const x = make("button", "pd-tag-remove");
  Object.assign(x, { type: "button", ariaLabel: words.removeFilter(name, v) });
  const cross = make("span", "pd-icon");
  Object.assign(cross, { ariaHidden: "true" });
  cross.dataset.icon = "x";
  x.append(cross);
  chip.append(make("span", "", `${name}: ${v}`), x);
  if (bar.dataset.name) {
    const input = make("input");
    Object.assign(input, { type: "hidden", name: bar.dataset.name, value: `${name}:${v}` });
    chip.append(input);
  }
  list_.append(chip);
}
on("click", (e) => {
  const bar = up(e, ".pd-filter-bar");
  if (!bar) return;
  const choice = up(e, ".pd-menu-item[data-filter-name]");
  if (choice && !off(choice)) {
    if (!tell(bar, "pd:add", choice.dataset)) return;
    addChip(bar, choice);
    changedFilters(bar);
    // With nothing left to add the button rests, and the keys go on at the new chip.
    if (addOf(bar)?.disabled)
      setTimeout(() => chipsOf(bar).at(-1)?.querySelector("button, a")?.focus());
    return;
  }
  const clear = up(e, "button.pd-filter-clear");
  if (!clear || clear.type !== "button" || !tell(bar, "pd:clear")) return;
  chipsOf(bar).forEach(shut);
  changedFilters(bar);
  addOf(bar)?.focus({ preventScroll: true });
});

// ---- Column choosers: tick to show, drag or use the grip to move (boards.js sorts the lines). The table in data-for follows
const columnsOf = (box) => [...box.querySelectorAll(":scope > ul > li[data-column]")];
const nameOf = (li) => li.querySelector("label")?.textContent.trim() ?? li.dataset.column;
const tickOf = (li) => li.querySelector('input[type="checkbox"]');
const tableOf = (box) => {
  const el = byId(box.dataset.for);
  return el && (el.matches("table") ? el : el.querySelector("table"));
};
/** What the headings were called, in the order the page came with: rows that come later are read by it. */
const origins = new WeakMap();
function applyColumns(box) {
  const table = tableOf(box);
  const heads = [...(table?.tHead?.rows[0]?.cells ?? [])];
  if (!heads.length) return;
  const all = columnsOf(box);
  if (!origins.has(table)) {
    // A heading says which column it is with data-column, else its words are the name in the list.
    for (const th of heads) {
      const li = all.find((x) => nameOf(x) === th.textContent.trim());
      if (li && !th.dataset.column) th.dataset.column = li.dataset.column;
    }
    origins.set(
      table,
      heads.map((th) => th.dataset.column),
    );
  }
  const origin = origins.get(table);
  const order = all.map((li) => li.dataset.column);
  const hidden = new Set(all.filter((li) => !tickOf(li).checked).map((li) => li.dataset.column));
  for (const row of table.rows) {
    const cells = [...row.cells];
    // A line over the whole width, such as "no rows", stays as it is.
    if (cells.length !== origin.length || cells.some((c) => c.colSpan > 1)) continue;
    if (!cells.some((c) => c.dataset.column))
      cells.forEach((c, i) => origin[i] && (c.dataset.column = origin[i]));
    const mine = cells.filter((c) => order.includes(c.dataset.column));
    const sorted = [...mine].sort(
      (a, b) => order.indexOf(a.dataset.column) - order.indexOf(b.dataset.column),
    );
    let next = 0;
    const wanted = cells.map((c) => (mine.includes(c) ? sorted[next++] : c));
    if (wanted.some((c, i) => c !== cells[i])) row.append(...wanted);
    for (const c of mine) {
      const hide = hidden.has(c.dataset.column);
      if (c.hidden !== hide) c.hidden = hide;
    }
  }
}
/** The last one that is shown stays. It is still sent with a form, so it is not disabled. */
function lastShown(box) {
  const shown = columnsOf(box).filter((li) => tickOf(li).checked);
  for (const li of columnsOf(box)) {
    const tick = tickOf(li);
    if (shown.length === 1 && shown[0] === li && !tick.disabled)
      tick.setAttribute("aria-disabled", "true");
    else tick.removeAttribute("aria-disabled");
  }
}
function setChooser(box) {
  put(box, "data-ready", "");
  lastShown(box);
  applyColumns(box);
}
const tellColumns = (box) => {
  lastShown(box);
  applyColumns(box);
  tell(box, "pd:change", {
    columns: columnsOf(box).map((li) => ({ id: li.dataset.column, hidden: !tickOf(li).checked })),
  });
};
on(
  "click",
  (e) => {
    if (up(e, '.pd-column-line input[aria-disabled="true"]')) e.preventDefault();
  },
  true,
);
on("change", (e) => {
  const box = up(e, ".pd-column-chooser");
  if (box) tellColumns(box);
});
on("pd:move", (e) => {
  const box = up(e, ".pd-column-chooser");
  // After every listener had its chance to say no.
  if (box) queueMicrotask(() => tellColumns(box));
});

on("reset", (e) =>
  setTimeout(() => {
    for (const box of e.target.querySelectorAll(".pd-theme-switcher")) markTheme(box);
    for (const box of e.target.querySelectorAll(".pd-column-chooser")) tellColumns(box);
  }),
);
SET.push(
  [".pd-theme-switcher", setThemes],
  [".pd-bottom-bar-row", setBottomBar],
  [".pd-save-bar", setSaveBar],
  [".pd-filter-bar", setFilters],
  [".pd-column-chooser", setChooser],
  [
    ".pd-table",
    (table) => {
      for (const box of document.querySelectorAll(".pd-column-chooser[data-for]"))
        if (tableOf(box) === table) applyColumns(box);
    },
  ],
);
WATCH.push("data-state");
