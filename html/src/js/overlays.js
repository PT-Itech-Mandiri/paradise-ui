// ---- Alert dialogs: a press beside one only nudges it
const ALERT = ".pd-alert-dialog";
const beside = (d, e) => {
  const r = d.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
on("pointerdown", (e) => {
  const d = e.target;
  if (!(d instanceof HTMLDialogElement) || !d.matches(ALERT) || !beside(d, e)) return;
  e.preventDefault();
  if (number(d, "--m-slide"))
    play(d, { transform: ["scale(1)", "scale(1.015)", "scale(1)"] }, "--m-pop", "--none");
});
// What was answered the last time is not the answer this time: Escape leaves returnValue as it is.
on(
  "beforetoggle",
  (e) => e.newState === "open" && e.target.matches(ALERT) && (e.target.returnValue = ""),
  true,
);

// ---- Collapsibles: a browser that can't go to a height it does not know yet gets the script's glide
if (!folds) SET.push([".pd-collapsible", setRoom]);

// ---- Toolbars and menubars count as one stop for Tab
const roved = new WeakMap();
function rove(box, all, want) {
  const mine = want ?? roved.get(box);
  const at = all.includes(mine) ? mine : all[0];
  if (!at) return;
  roved.set(box, at);
  for (const x of all) put(x, "tabindex", x === at ? "0" : "-1");
}
const own = (box, what, outer) =>
  [...box.querySelectorAll(what)].filter(
    (x) => x.closest(outer) === box && !x.matches(":disabled"),
  );
const tools = (bar) => own(bar, ".pd-toolbar-button", ".pd-toolbar");
const heads = (bar) => own(bar, ".pd-menubar-trigger", ".pd-menubar");
const rtl = (el) => getComputedStyle(el).direction === "rtl";
/** The arrows of a row, turned round where the text runs from right to left. */
function along(e, box, all, el) {
  const to = step(e, all, all.indexOf(el), "x");
  if (!to || !rtl(box) || !e.key.startsWith("Arrow")) return to;
  const n = all.length;
  return all[(all.indexOf(el) + (e.key === "ArrowRight" ? -1 : 1) + n) % n];
}
function setToolbar(bar) {
  give(bar, "role", "toolbar");
  rove(bar, tools(bar));
}
on("focusin", (e) => {
  const t = up(e, ".pd-toolbar-button");
  const bar = t?.closest(".pd-toolbar");
  if (bar) rove(bar, tools(bar), t);
});
on("keydown", (e) => {
  const t = up(e, ".pd-toolbar-button");
  const bar = t?.closest(".pd-toolbar");
  if (!bar || e.defaultPrevented) return;
  const to =
    bar.getAttribute("aria-orientation") === "vertical"
      ? ["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key) &&
        step(e, tools(bar), tools(bar).indexOf(t))
      : along(e, bar, tools(bar), t);
  if (!to) return;
  e.preventDefault();
  to.focus();
});
// One that is off but can still be reached takes no press.
on(
  "click",
  (e) => {
    if (
      !up(e, '.pd-toolbar-button[aria-disabled="true"], .pd-menubar-trigger[aria-disabled="true"]')
    )
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);

const menuOf = (b) => byId(b.getAttribute("popovertarget"));
const openHead = (bar) => heads(bar).find((b) => menuOf(b)?.matches(":popover-open"));
/** The ground under the word whose menu is open. It goes from word to word. */
function markBar(bar) {
  const b = openHead(bar);
  if (!b) return delete bar.dataset.glides;
  bar.toggleAttribute("data-still", keys || !("glides" in bar.dataset));
  for (const [name, v] of [
    ["x", b.offsetLeft],
    ["y", b.offsetTop],
    ["w", b.offsetWidth],
    ["h", b.offsetHeight],
  ])
    bar.style.setProperty(`--pd-${name}`, `${v}px`);
  bar.dataset.glides = "";
}
function setMenubar(bar) {
  give(bar, "role", "menubar");
  const all = heads(bar);
  for (const b of all) {
    give(b, "role", "menuitem");
    give(b, "type", "button");
  }
  rove(bar, all, openHead(bar));
}
on(
  "toggle",
  (e) => {
    if (!e.target.matches(".pd-menu")) return;
    const b = opener(e.target);
    const bar = b?.closest(".pd-menubar");
    if (!bar) return;
    rove(bar, heads(bar), openHead(bar) ?? b);
    markBar(bar);
  },
  true,
);
/** Opens the menu of another word. For the mouse it comes from where the last one stood. */
function switchTo(bar, b) {
  const old = openHead(bar);
  const m = menuOf(b);
  if (!old || old === b || !m) return;
  const was = menuOf(old).getBoundingClientRect();
  rove(bar, heads(bar), b);
  // Out of the menu that goes: the focus would be lost with it.
  b.focus({ preventScroll: true });
  b.click();
  m.dataset.instant = "";
  if (keys) return;
  requestAnimationFrame(() => {
    const now = m.getBoundingClientRect();
    const [x, y] = [was.left - now.left, was.top - now.top];
    if (Math.min(Math.abs(x), Math.abs(y)) < 12 && Math.abs(x) + Math.abs(y) < 500)
      play(m, { transform: [`translate(${x}px, ${y}px)`, "none"] }, "--m-glide", "--ease-glide", {
        times: 0.7,
      });
  });
}
on("pointerover", (e) => {
  const b = e.pointerType === "mouse" && up(e, ".pd-menubar-trigger");
  const bar = b && b.closest(".pd-menubar");
  if (!bar || off(b) || !openHead(bar)) return;
  keys = false;
  switchTo(bar, b);
});
on("keydown", (e) => {
  if (e.defaultPrevented || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  let b = up(e, ".pd-menubar-trigger");
  const inMenu = !b;
  const m = inMenu && up(e, ".pd-menu");
  if (m) b = opener(m);
  const bar = b?.closest(".pd-menubar");
  // In an open menu Home and End go to its first and last line.
  if (!bar || (inMenu && !e.key.startsWith("Arrow"))) return;
  const to = along(e, bar, heads(bar), b);
  if (!to) return;
  e.preventDefault();
  if (openHead(bar) && menuOf(to)) switchTo(bar, to);
  else {
    if (inMenu) m.hidePopover();
    to.focus();
  }
});

// The browser gives the focus back only after the first menu of a row of switches, so Escape and a choice do it here.
const barOf = (m) => {
  const b = m ? opener(m) : null;
  return b?.closest(".pd-menubar") ? b : null;
};
on("keydown", (e) => {
  const m = e.key === "Escape" && up(e, ".pd-menu");
  const b = barOf(m);
  if (!b) return;
  e.preventDefault();
  m.hidePopover();
  b.focus({ preventScroll: true });
});
on("click", (e) => {
  const m = up(e, ".pd-menu-item")?.closest(".pd-menu");
  const b = barOf(m);
  if (
    b &&
    !m.matches(":popover-open") &&
    (document.activeElement === document.body || m.contains(document.activeElement))
  )
    b.focus({ preventScroll: true, focusVisible: keys });
});

// ---- Context menus: at the place of the press. popover="manual", or the letting go of the button would close it at once
const CONTEXT = ".pd-menu[data-context]";
const shown = () => document.querySelector(`${CONTEXT}:popover-open`);
const backTo = new WeakMap();
function showAt(trigger, x, y) {
  const m = byId(trigger.dataset.contextMenu);
  if (!m?.showPopover) return;
  const had = shown();
  if (had) had.hidePopover();
  const focused = document.activeElement;
  backTo.set(m, trigger.contains(focused) || focused !== document.body ? focused : null);
  if (!m.hasAttribute("aria-label")) give(m, "aria-labelledby", idOf(trigger));
  Object.assign(m.style, { positionArea: "none", margin: "0", inset: "0 auto auto 0" });
  m.toggleAttribute("data-instant", keys);
  delete m.dataset.glides;
  m.showPopover();
  // Without what the growing adds.
  const [w, h] = [m.offsetWidth, m.offsetHeight];
  const left = Math.max(5, x + w > root.clientWidth - 5 ? x - w : x);
  const over = y + h > innerHeight - 5;
  const top = !over ? y : y - h >= 5 ? y - h : Math.max(5, innerHeight - 5 - h);
  Object.assign(m.style, { left: `${left}px`, top: `${top}px` });
  m.dataset.at = over ? "top" : "bottom";
  m.style.setProperty("--pd-from", `${Math.round(x - left)}px`);
}
let long = null;
let longAt = -1000;
const stopLong = () => {
  clearTimeout(long?.timer);
  long = null;
};
on("contextmenu", (e) => {
  if (up(e, CONTEXT)) return e.preventDefault();
  const t = up(e, "[data-context-menu]");
  if (!t || !byId(t.dataset.contextMenu)) return;
  e.preventDefault();
  stopLong();
  // A long press on Android says this as well: the menu is open already.
  if (performance.now() - longAt < 800 && shown()) return;
  let [x, y] = [e.clientX, e.clientY];
  if (keys && !x && !y) {
    const r = e.target.getBoundingClientRect();
    [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
  }
  showAt(t, x, y);
});
// iOS says nothing at a long press.
on("pointerdown", (e) => {
  stopLong();
  const t = e.pointerType !== "mouse" && up(e, "[data-context-menu]");
  if (!t) return;
  const [x, y] = [e.clientX, e.clientY];
  long = {
    x,
    y,
    timer: setTimeout(() => {
      longAt = performance.now();
      keys = false;
      showAt(t, x, y);
    }, 500),
  };
});
on("pointermove", (e) => {
  if (long && Math.hypot(e.clientX - long.x, e.clientY - long.y) > 10) stopLong();
});
on("pointerup", stopLong);
on("pointercancel", stopLong);
on(
  "pointerdown",
  (e) => {
    const m = shown();
    if (m && !m.contains(e.target)) m.hidePopover();
  },
  true,
);
on("keydown", (e) => {
  const m = e.key === "Escape" && shown();
  if (!m) return;
  e.preventDefault();
  m.hidePopover();
});
on(
  "toggle",
  (e) => {
    const m = e.target;
    if (e.newState === "open" || !m.matches(CONTEXT)) return;
    const to = backTo.get(m);
    if (
      to?.isConnected &&
      (m.contains(document.activeElement) || document.activeElement === document.body)
    )
      to.focus({ preventScroll: true });
  },
  true,
);
addEventListener("resize", () => shown()?.hidePopover());
addEventListener("scroll", (e) => !shown()?.contains(e.target) && shown()?.hidePopover(), true);

// ---- Preview cards: a moment after the mouse or the focus rests on the link
let preview = null;
let soonCard;
const cardOf = (link) => byId(link.dataset.preview);
const inPreview = (el) => preview && (preview.link.contains(el) || preview.card.contains(el));
function hideCard() {
  clearTimeout(soonCard);
  const was = preview;
  preview = null;
  if (was?.card.matches(":popover-open")) was.card.hidePopover();
}
function showCard(link) {
  const card = cardOf(link);
  if (!card?.showPopover || !link.isConnected) return;
  hideCard();
  preview = { link, card };
  card.dataset.byScript = "";
  give(card, "data-align", "center");
  place(card, link);
  card.showPopover();
}
const wait = (link, time) => {
  clearTimeout(soonCard);
  if (link !== preview?.link) soonCard = setTimeout(() => showCard(link), time);
};
const leaving = () => {
  clearTimeout(soonCard);
  if (preview) soonCard = setTimeout(hideCard, 300);
};
on("pointerover", (e) => {
  if (e.pointerType !== "mouse") return;
  const link = up(e, "[data-preview]");
  if (link) wait(link, 600);
  if (inPreview(e.target)) {
    if (!link || link === preview.link) clearTimeout(soonCard);
  }
});
on("pointerout", (e) => {
  if (e.pointerType !== "mouse") return;
  const link = up(e, "[data-preview]");
  if (link?.contains(e.relatedTarget)) return;
  if (inPreview(e.target) && !inPreview(e.relatedTarget)) leaving();
  else if (link && !preview) clearTimeout(soonCard);
  else if (link) leaving();
});
on("focusin", (e) => {
  const link = keys && up(e, "[data-preview]");
  if (link) wait(link, 600);
  else if (inPreview(e.target)) clearTimeout(soonCard);
});
on("focusout", (e) => {
  if (up(e, "[data-preview]") || inPreview(e.target)) {
    if (!inPreview(e.relatedTarget)) leaving();
  }
});
on("pointerdown", (e) =>
  preview && !preview.card.contains(e.target) ? hideCard() : clearTimeout(soonCard),
);
on(
  "keydown",
  (e) => {
    if (e.key !== "Escape" || !preview) return;
    // Only the card goes, not the dialog round it.
    e.preventDefault();
    hideCard();
  },
  true,
);
const followCard = (e) => preview && e.target !== preview.card && place(preview.card, preview.link);
addEventListener("resize", followCard);
addEventListener("scroll", followCard, true);

// ---- Scroll areas: the browser scrolls, ours are the thin bars
const areaParts = (area) => [
  area.querySelector(":scope > .pd-scroll-view"),
  [...area.querySelectorAll(":scope > .pd-scroll-bar")],
];
function measureArea(area) {
  const [view, bars] = areaParts(area);
  if (!view) return;
  const over = { x: view.scrollWidth - view.clientWidth, y: view.scrollHeight - view.clientHeight };
  for (const bar of bars) bar.toggleAttribute("hidden", over[bar.dataset.way] < 1);
  area.toggleAttribute("data-both", over.x >= 1 && over.y >= 1);
  for (const bar of bars) {
    if (bar.hidden) continue;
    const y = bar.dataset.way === "y";
    const size = y ? view.clientHeight : view.clientWidth;
    const all = y ? view.scrollHeight : view.scrollWidth;
    // Inside the padding of two pixels on each side.
    const track = (y ? bar.clientHeight : bar.clientWidth) - 4;
    const thumb = Math.max(16, (track * size) / all);
    const at = ((y ? view.scrollTop : view.scrollLeft) / (all - size)) * (track - thumb);
    const s = bar.firstElementChild.style;
    s[y ? "height" : "width"] = `${thumb}px`;
    s.translate = y ? `0 ${at}px` : `${at}px 0`;
  }
}
const areaSizes =
  "ResizeObserver" in window &&
  new ResizeObserver((all) => {
    for (const area of new Set(all.map((e) => e.target.closest(".pd-scroll-area"))))
      if (area) measureArea(area);
  });
function setArea(area) {
  const [view, bars] = areaParts(area);
  if (!view || !areaSizes) return;
  area.dataset.bars = "";
  if (!bars.length)
    for (const way of ["y", "x"]) {
      const bar = make("div", "pd-scroll-bar");
      bar.dataset.way = way;
      bar.ariaHidden = "true";
      bar.append(make("div", "pd-scroll-thumb"));
      area.append(bar);
    }
  for (const el of [view, ...view.children]) areaSizes.observe(el);
  measureArea(area);
}
const scrolled = new WeakMap();
on(
  "scroll",
  (e) => {
    const view = e.target;
    if (!view.matches?.(".pd-scroll-view")) return;
    const area = view.parentElement;
    measureArea(area);
    area.dataset.scrolling = "";
    clearTimeout(scrolled.get(area));
    scrolled.set(
      area,
      setTimeout(() => delete area.dataset.scrolling, 500),
    );
  },
  true,
);
let drag = null;
on("pointerdown", (e) => {
  const bar = up(e, ".pd-scroll-bar");
  if (!bar || e.button) return;
  e.preventDefault();
  const view = bar.parentElement.querySelector(":scope > .pd-scroll-view");
  const y = bar.dataset.way === "y";
  const thumb = bar.firstElementChild;
  const [key, client] = y ? ["scrollTop", "clientY"] : ["scrollLeft", "clientX"];
  const box = thumb.getBoundingClientRect();
  const room = (y ? bar.clientHeight : bar.clientWidth) - 4 - (y ? box.height : box.width);
  const per =
    (y ? view.scrollHeight - view.clientHeight : view.scrollWidth - view.clientWidth) /
    Math.max(1, room);
  // A press on the track goes there at once.
  if (e.target !== thumb)
    view[key] += (e[client] - (y ? box.top + box.height / 2 : box.left + box.width / 2)) * per;
  drag = { view, key, client, per, from: e[client], was: view[key] };
  bar.setPointerCapture?.(e.pointerId);
});
on("pointermove", (e) => {
  if (drag) drag.view[drag.key] = drag.was + (e[drag.client] - drag.from) * drag.per;
});
on("pointerup", () => (drag = null));
on("pointercancel", () => (drag = null));
on(
  "wheel",
  (e) => {
    const bar = up(e, ".pd-scroll-bar");
    bar?.parentElement.querySelector(":scope > .pd-scroll-view").scrollBy(e.deltaX, e.deltaY);
  },
  { passive: true },
);

// ---- The command palette: type to narrow, arrows to go, Enter to do it
const COMMAND = ".pd-command";
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const commands = (d) => [...d.querySelectorAll(".pd-command-item")];
const seen = (d) => commands(d).filter((i) => !i.hidden);
function light(d, line, scroll) {
  const input = d.querySelector(".pd-command-input");
  for (const i of commands(d)) {
    put(i, "aria-selected", String(i === line));
    i.toggleAttribute("data-highlighted", i === line);
  }
  if (line) put(input, "aria-activedescendant", idOf(line));
  else input.removeAttribute("aria-activedescendant");
  if (scroll) line?.scrollIntoView({ block: "nearest" });
}
function narrow(d, anew) {
  const input = d.querySelector(".pd-command-input");
  const list = d.querySelector(".pd-command-list");
  if (!input || !list) return;
  const q = plain(input.value.trim());
  for (const i of commands(d)) {
    const name = i.querySelector(".pd-command-text") ?? i;
    i.toggleAttribute(
      "hidden",
      !plain(`${name.textContent.trim()} ${i.dataset.words ?? ""}`).includes(q),
    );
  }
  for (const g of d.querySelectorAll(".pd-command-group"))
    g.toggleAttribute("hidden", !g.querySelector(".pd-command-item:not([hidden])"));
  const all = seen(d);
  d.querySelector(".pd-command-empty")?.toggleAttribute("hidden", all.length > 0);
  list.toggleAttribute("data-empty", !all.length);
  light(d, (!anew && all.find((i) => "highlighted" in i.dataset)) || all[0] || null, anew);
}
function setCommand(d) {
  // It does not glide to another height as other dialogs do: this stands before the core looks for those.
  if (!rooms.has(d)) rooms.set(d, null);
  const input = d.querySelector(".pd-command-input");
  const list = d.querySelector(".pd-command-list");
  if (!input || !list) return;
  give(d, "aria-label", words.commands);
  for (const [name, v] of [
    ["role", "combobox"],
    ["aria-expanded", "true"],
    ["aria-autocomplete", "list"],
    ["aria-controls", idOf(list)],
    ["autocomplete", "off"],
    ["spellcheck", "false"],
    ["aria-label", input.placeholder || words.commands],
  ])
    give(input, name, v);
  give(list, "role", "listbox");
  give(list, "aria-label", words.commands);
  for (const g of list.querySelectorAll(".pd-command-group")) {
    give(g, "role", "group");
    const label = g.querySelector(".pd-menu-label");
    if (label) give(g, "aria-labelledby", idOf(label));
  }
  for (const i of commands(d)) {
    give(i, "role", "option");
    give(i, "tabindex", "-1");
  }
  narrow(d);
}
Object.assign(words, { commands: "Commands" });
on("input", (e) => {
  const d = up(e, ".pd-command-input")?.closest(COMMAND);
  if (d) narrow(d, true);
});
on("keydown", (e) => {
  const d = up(e, ".pd-command-input")?.closest(COMMAND);
  if (!d || e.isComposing) return;
  const all = seen(d);
  const at = all.findIndex((i) => "highlighted" in i.dataset);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    light(d, step(e, all, at), true);
  } else if (e.key === "Enter") {
    e.preventDefault();
    all[at]?.click();
  }
});
on("pointermove", (e) => {
  const i = up(e, ".pd-command-item");
  if (i && !("highlighted" in i.dataset)) light(i.closest(COMMAND), i);
});
// The focus stays in the field.
on("mousedown", (e) => up(e, ".pd-command-item") && e.preventDefault());
on("click", (e) => {
  const i = up(e, ".pd-command-item");
  const d = i?.closest(COMMAND);
  if (!d) return;
  close(d);
  tell(i, "pd:select", { value: i.value || i.getAttribute("href") || i.dataset.value });
});
// The next time it begins anew.
on(
  "close",
  (e) => {
    if (!e.target.matches?.(COMMAND)) return;
    const input = e.target.querySelector(".pd-command-input");
    if (input) input.value = "";
    narrow(e.target, true);
  },
  true,
);
// Ctrl K, or Command K on a Mac. data-hotkey="off" leaves the keys alone.
on("keydown", (e) => {
  if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.defaultPrevented) return;
  const d = document.querySelector(`dialog${COMMAND}:not([data-hotkey="off"])`);
  if (!d) return;
  e.preventDefault();
  if (d.open) close(d);
  else open(d);
});
// A browser without closedby: a press beside the palette closes it, as the core does for the other dialogs.
if (!("closedBy" in HTMLDialogElement.prototype))
  on(
    "click",
    (e) => e.target.matches?.(`dialog${COMMAND}`) && beside(e.target, e) && close(e.target),
  );

SET.push(
  [".pd-toolbar", setToolbar],
  [".pd-menubar", setMenubar],
  [".pd-scroll-area", setArea],
  [COMMAND, setCommand],
);
