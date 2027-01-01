// Month calendar, Gantt, putting things in another order (list, board, tiles, rows, column chooser), cells to edit and panels
// to pull. Each changes what stands in the page and says so with an event; nothing is kept that the page does not show.
Object.assign(words, {
  move: (name) => `Move ${name}`,
  sortHelp: "Space or enter picks it up, arrows move it, space drops it, escape puts it back.",
  picked: (name, at, n, lane) =>
    `Picked up ${name}, position ${at} of ${n}${lane ? ` in ${lane}` : ""}.`,
  movedTo: (name, at, n, lane) => `${name}, position ${at} of ${n}${lane ? ` in ${lane}` : ""}.`,
  dropped: (name, at, n, lane) =>
    `Dropped ${name}, position ${at} of ${n}${lane ? ` in ${lane}` : ""}.`,
  putBack: (name, at, n, lane) =>
    `Cancelled. ${name} is back at position ${at} of ${n}${lane ? ` in ${lane}` : ""}.`,
  takesNoMore: (lane) => `${lane || "That list"} takes no more.`,
  cards: " cards",
  cardsFull: " cards, full",
  noRows: "No rows",
  editCell: (label, value) => `Edit ${label}: ${value}`,
  dates: (from, to) => `${from} to ${to}`,
  taskBar: "task bar",
  monthCalendar: "Calendar",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  isToday: ", today",
  events: (n) => `, ${n} ${n === 1 ? "event" : "events"}`,
  allEvents: (n, date) => `All ${n} events on ${date}`,
  resize: "Resize",
});

const DAY = 864e5;
const lang = () => root.lang || "en";
/** A day as a number, so a day more is one more, whatever the clock does. */
const dayOf = (s) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s ?? "");
  return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / DAY : null;
};
const isoOf = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const dateOf = (n) => new Date(n * DAY);
// Plain "en" would put the month before the day; the days here stand as in "Tuesday 12 January".
const nameIn = (n, how) =>
  dateOf(n).toLocaleDateString(how.day && lang() === "en" ? "en-GB" : lang(), {
    ...how,
    timeZone: "UTC",
  });
const todayNo = () => {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
};
const write = (el, text) => el.textContent === text || (el.textContent = text);
const picture = (name) => {
  const i = make("span", "pd-icon");
  i.ariaHidden = "true";
  i.dataset.icon = name;
  return i;
};

// ---- Putting in order. The things move in the page as they are carried; cancelled, they go back where they were
const SORT = ".pd-sortable, .pd-kanban, .pd-bento[data-sortable], .pd-editable, .pd-column-chooser";
const own = (box, what) =>
  [...box.querySelectorAll(what)].filter((e) => e.closest("[data-sort-root]") === box);
const lanesOf = (box) => own(box, "[data-sort-lane]");
const listOf = (lane) => lane.querySelector(":scope > [data-sort-list]") ?? lane;
const itemsOf = (lane) =>
  [...listOf(lane).children].filter((e) => e.hasAttribute("data-sort-item"));
const gripOf = (item) => item.querySelector(".pd-grip");
const calledIt = (item) =>
  item.dataset.name ?? item.querySelector("label")?.textContent.trim() ?? item.textContent.trim();
const placeOf = (item) => {
  const lane = item.closest("[data-sort-lane]");
  return { lane, index: itemsOf(lane).indexOf(item) };
};
const fixed = (box) =>
  "disabled" in box.dataset || (box.matches(".pd-editable") && !("reorder" in box.dataset));
const isGrid = (box) => box.matches(".pd-bento");
const isRows = (box) => box.matches(".pd-editable");
const isBoard = (box) => box.matches(".pd-kanban");
const sortSay = (box, what, item) => {
  const { lane, index } = placeOf(item);
  box.querySelector(":scope > [data-said]").textContent = words[what](
    calledIt(item),
    index + 1,
    itemsOf(lane).length,
    lane.dataset.laneName,
  );
};
let held = null;
const full = (lane) => lane.dataset.limit && itemsOf(lane).length >= Number(lane.dataset.limit);
/** A lane takes back what came from it; another only with room, and rows change their group only where that is allowed. */
const takes = (box, lane) =>
  lane === held.from.lane || (!("keepGroups" in box.dataset) && !full(lane));

const onceMore = (box, name, how) => {
  let el = box.querySelector(`:scope > [data-${name}]`);
  if (!el) {
    el = make("span", "pd-sr-only");
    el.setAttribute(`data-${name}`, "");
    how(el);
    box.append(el);
  }
  return el;
};
const paged = new WeakMap();
/** Counts, empty places, what a form sends and the page that is shown. Only what differs is written. */
function tidy(box) {
  const lanes = lanesOf(box);
  for (const lane of lanes) {
    const items = itemsOf(lane);
    const n = items.length;
    const count = lane.querySelector(".pd-kanban-count");
    if (count) {
      const limit = lane.dataset.limit;
      write(count.querySelector("b"), limit ? `${n} / ${limit}` : String(n));
      write(count.querySelector(".pd-sr-only"), full(lane) ? words.cardsFull : words.cards);
      lane.toggleAttribute("data-full", Boolean(full(lane)));
    }
    const group = lane.querySelector(".pd-editable-count");
    if (group) write(group, `(${n})`);
    if (isRows(box)) {
      const empty = lane.querySelector(":scope > .pd-editable-empty");
      if (n) empty?.remove();
      else if (!empty) {
        const td = make("td", "", words.noRows);
        td.colSpan = box.querySelector("thead tr")?.cells.length ?? 1;
        const tr = make("tr", "pd-editable-empty");
        tr.append(td);
        lane.append(tr);
      }
    }
    const { name } = box.dataset;
    if (name)
      for (const item of items)
        for (const input of item.querySelectorAll("input[data-sort-input]")) {
          if (input.dataset.sortInput === "lane")
            put(input, "name", `${name}[${lane.dataset.sortLane}][]`);
          else put(input, "value", lane.dataset.sortLane);
        }
  }
  const size = Number(box.dataset.size);
  if (!size) return;
  const all = lanes.flatMap(itemsOf);
  const most = Math.max(1, Math.ceil(all.length / size));
  const carried = held?.box === box ? all.indexOf(held.item) : -1;
  const page =
    carried < 0
      ? Math.min(Math.max(1, Number(box.dataset.page) || 1), most)
      : Math.floor(carried / size) + 1;
  put(box, "data-page", String(page));
  all.forEach((item, i) => {
    const hide = Math.floor(i / size) + 1 !== page;
    if (item.hidden !== hide) item.hidden = hide;
  });
  if (isRows(box)) {
    let before = 0;
    for (const lane of lanes) {
      const items = itemsOf(lane);
      const hide = items.length
        ? items.every((x) => x.hidden)
        : Math.min(most, Math.floor(before / size) + 1) !== page;
      if (lane.hidden !== hide) lane.hidden = hide;
      before += items.length;
    }
  }
  let bar = box.querySelector(":scope > .pd-pagination");
  const sig = `${page}|${all.length}|${size}`;
  if (all.length <= size) return bar?.remove();
  if (bar && paged.get(bar) === sig) return;
  if (!bar) {
    bar = make("div", "pd-pagination");
    box.append(bar);
  }
  paged.set(bar, sig);
  pages(bar, {
    page,
    total: all.length,
    size,
    go: (to) => {
      box.dataset.page = to;
      tidy(box);
    },
  });
}
function setSort(box) {
  give(box, "data-sort-root", "");
  if (box.matches(".pd-column-chooser")) {
    const list = box.querySelector(":scope > ul");
    if (!list) return;
    give(list, "data-sort-lane", "columns");
    for (const li of list.querySelectorAll(":scope > li[data-column]"))
      give(li, "data-sort-item", li.dataset.column);
  }
  const help = onceMore(box, "help", (el) => (el.textContent = words.sortHelp));
  onceMore(box, "said", (el) => {
    el.ariaLive = "assertive";
    el.ariaAtomic = "true";
  });
  for (const item of own(box, "[data-sort-item]")) {
    const grip = gripOf(item);
    if (!grip) continue;
    give(grip, "aria-label", words.move(calledIt(item)));
    give(grip, "aria-pressed", "false");
    give(grip, "aria-describedby", idOf(help));
  }
  give(box, "data-ready", "");
  tidy(box);
}
/** Where an element lies without what a movement adds to it just now. */
const layout = (el) => {
  const r = el.getBoundingClientRect();
  const [x = 0, y = 0] = (getComputedStyle(el).translate.match(/-?[\d.]+/g) ?? []).map(Number);
  return new DOMRect(r.x - x, r.y - y, r.width, r.height);
};
const glides = new WeakMap();
/** To another place, and everything that had to make room glides there. */
function moveTo(box, item, lane, to) {
  const now = placeOf(item);
  const others = itemsOf(lane).filter((x) => x !== item);
  const index = Math.max(0, Math.min(others.length, to));
  if (now.lane === lane && now.index === index) return false;
  const all = own(box, "[data-sort-item]");
  const was = new Map(all.map((x) => [x, x.getBoundingClientRect()]));
  const grip = gripOf(item);
  const focused = document.activeElement === grip;
  if (now.lane === lane) {
    // The others move round it, so it keeps the focus.
    const line = itemsOf(lane);
    if (index > now.index) item.before(...line.slice(now.index + 1, index + 1));
    else item.after(...line.slice(index, now.index));
  } else if (others[index]) others[index].before(item);
  else if (others.length) others.at(-1).after(item);
  else listOf(lane).append(item);
  tidy(box);
  if (focused) grip.focus({ preventScroll: true });
  for (const x of all) {
    glides.get(x)?.cancel();
    const a = was.get(x);
    const b = x.getBoundingClientRect();
    if (!a.width || !b.width || (a.x === b.x && a.y === b.y)) continue;
    const run = play(x, { translate: [`${a.x - b.x}px ${a.y - b.y}px`, "0 0"] });
    if (run) glides.set(x, run);
  }
  return true;
}
const pick = (box, item, by) => {
  held = { box, item, by, from: placeOf(item) };
  item.dataset.held = by;
  gripOf(item)?.setAttribute("aria-pressed", "true");
  sortSay(box, "picked", item);
};
function go(lane, index) {
  const { box, item } = held;
  if (moveTo(box, item, lane, index)) sortSay(box, "movedTo", item);
}
function letDrop(back) {
  if (!held) return;
  const { box, item, from } = held;
  if (!item.isConnected || !box.contains(item)) return void (held = null);
  if (back) moveTo(box, item, from.lane, from.index);
  const to = placeOf(item);
  held = null;
  delete item.dataset.held;
  gripOf(item)?.setAttribute("aria-pressed", "false");
  sortSay(box, back ? "putBack" : "dropped", item);
  if (back || (to.lane === from.lane && to.index === from.index)) return;
  const place = (p) => ({ lane: p.lane.dataset.sortLane, index: p.index });
  const ok = tell(box, "pd:move", {
    id: item.dataset.sortItem,
    from: place(from),
    to: place(to),
    lanes: lanesOf(box).map((l) => ({
      id: l.dataset.sortLane,
      ids: itemsOf(l).map((x) => x.dataset.sortItem),
    })),
  });
  // Somebody said no: back it goes.
  if (!ok) moveTo(box, item, from.lane, from.index);
}
const sortGrip = (e) => {
  const grip = up(e, ".pd-grip");
  const item = grip?.closest("[data-sort-item]");
  const box = item?.closest("[data-sort-root]");
  return box && !fixed(box) ? { grip, item, box } : null;
};
on("keydown", (e) => {
  const at = sortGrip(e);
  if (!at) return;
  const { item, box, grip } = at;
  if (held && !held.item.isConnected) held = null;
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (e.repeat) return;
    if (held?.item === item) return letDrop(false);
    letDrop(true);
    return pick(box, item, "key");
  }
  if (held?.item !== item) return;
  // Going on with tab puts it back first, and the focus goes on from there.
  if (e.key === "Tab") return letDrop(true);
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    letDrop(true);
    return grip.focus();
  }
  const { lane, index } = placeOf(item);
  const grid = isGrid(box);
  const along = {
    ArrowUp: -1,
    ArrowDown: 1,
    ...(grid ? { ArrowLeft: -1, ArrowRight: 1 } : {}),
  }[e.key];
  const across = grid ? 0 : { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!along && !across && e.key !== "Home" && e.key !== "End") return;
  e.preventDefault();
  const lanes = lanesOf(box);
  if (across) {
    for (let i = lanes.indexOf(lane) + across; lanes[i]; i += across) {
      if (takes(box, lanes[i])) {
        go(lanes[i], index);
        break;
      }
      box.querySelector(":scope > [data-said]").textContent = words.takesNoMore(
        lanes[i].dataset.laneName,
      );
    }
  } else {
    const n = itemsOf(lane).length;
    // Rows stand under each other: up and down go on into the next group.
    if (isRows(box) && along && (index + along < 0 || index + along >= n)) {
      for (let i = lanes.indexOf(lane) + along; lanes[i]; i += along)
        if (takes(box, lanes[i])) {
          go(lanes[i], along < 0 ? itemsOf(lanes[i]).length : 0);
          break;
        }
    } else go(lane, e.key === "Home" ? 0 : e.key === "End" ? n : index + along);
  }
  gripOf(item).focus({ preventScroll: true });
  item.scrollIntoView({ block: "nearest", inline: "nearest" });
});
// Space also clicks when it is let go.
on("keyup", (e) => e.key === " " && sortGrip(e) && e.preventDefault());
// A screen reader presses with a click that has no count.
on("click", (e) => {
  const at = e.detail === 0 && sortGrip(e);
  if (!at) return;
  if (held?.item === at.item) letDrop(false);
  else {
    letDrop(true);
    pick(at.box, at.item, "key");
  }
});
on("focusout", (e) => {
  if (held?.by === "key" && e.relatedTarget && held.item.contains(e.target)) letDrop(true);
});

/** A copy in the top layer of the browser: no scroll box cuts it off and it keeps the look of where it came from. */
function ghostOf(item, box) {
  const r = item.getBoundingClientRect();
  const ghost = make("div");
  let copy = item.cloneNode(true);
  if (item.tagName === "TR") {
    const table = make("table", item.closest("table").className);
    table.style.width = `${r.width}px`;
    [...item.children].forEach((cell, i) => {
      copy.children[i].style.width = `${cell.getBoundingClientRect().width}px`;
      copy.children[i].style.position = "static";
    });
    table.createTBody().append(copy);
    copy = table;
  }
  for (const e of [copy, ...copy.querySelectorAll("*")])
    // A copy sends nothing with a form, and does not take the choice from the radio it was copied from.
    for (const a of ["id", "name", "data-sort-item", "data-held"]) e.removeAttribute(a);
  Object.assign(copy.style, { margin: "0", width: `${r.width}px`, height: `${r.height}px` });
  ghost.append(copy);
  ghost.popover = "manual";
  ghost.ariaHidden = "true";
  ghost.inert = true;
  ghost.className = "pd-sort-ghost";
  ghost.style.cssText = `width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(item).borderRadius};translate:${r.left}px ${r.top}px`;
  box.append(ghost);
  ghost.showPopover?.();
  return { box: ghost, rect: r };
}
/** Scrolls what is near the pointer, the nearer to the edge the faster. */
function autoscroll(from, x, y) {
  const EDGE = 48;
  const speed = (at, low, high) =>
    at < low + EDGE
      ? -Math.ceil(Math.min(1, (low + EDGE - at) / EDGE) * 12)
      : at > high - EDGE
        ? Math.ceil(Math.min(1, (at - high + EDGE) / EDGE) * 12)
        : 0;
  let [moved, doneX, doneY] = [false, false, false];
  for (let el = from; el; el = el.parentElement) {
    const page = el === document.scrollingElement;
    const style = getComputedStyle(el);
    const can = (o) => page || o === "auto" || o === "scroll";
    const r = page ? new DOMRect(0, 0, innerWidth, innerHeight) : el.getBoundingClientRect();
    const dx = !doneX && can(style.overflowX) ? speed(x, r.left, r.right) : 0;
    const dy = !doneY && can(style.overflowY) ? speed(y, r.top, r.bottom) : 0;
    if (!dx && !dy) continue;
    const [left, top] = [el.scrollLeft, el.scrollTop];
    el.scrollLeft += dx;
    el.scrollTop += dy;
    doneX ||= el.scrollLeft !== left;
    doneY ||= el.scrollTop !== top;
    moved ||= el.scrollLeft !== left || el.scrollTop !== top;
  }
  return moved;
}
let dragging = false;
on("pointerdown", (e) => {
  if (held?.by === "key" && !held.item.contains(e.target)) letDrop(true);
  const item = up(e, "[data-sort-item]");
  const box = item?.closest("[data-sort-root]");
  if (!box || e.button !== 0 || dragging || fixed(box)) return;
  // A list inside a tile looks after itself: its lines do not take the tile with them.
  if (e.target.closest("[data-sort-root]") !== box) return;
  const grip = up(e, ".pd-grip");
  // A finger that goes over a card scrolls; it drags by the grip. The mouse takes it anywhere that is not a control.
  if (
    !grip &&
    (e.pointerType !== "mouse" ||
      up(e, "a, button, input, select, textarea, label, summary, [contenteditable]"))
  )
    return;
  if (e.pointerType === "mouse") e.preventDefault();
  const start = { x: e.clientX, y: e.clientY };
  let at = start;
  let ghost = null;
  let frame = 0;
  let over = "";
  const aim = () => {
    if (held?.item !== item) return;
    const far = (el) => {
      const r = el.getBoundingClientRect();
      return Math.hypot(
        Math.max(r.left - at.x, 0, at.x - r.right),
        Math.max(r.top - at.y, 0, at.y - r.bottom),
      );
    };
    const lane = lanesOf(box)
      .filter((l) => !l.hidden)
      .reduce((best, l) => (!best || far(l) < far(best) ? l : best), null);
    if (!lane || !takes(box, lane)) return;
    const others = itemsOf(lane).filter((x) => x !== item && !x.hidden);
    const index = (x) =>
      itemsOf(lane)
        .filter((i) => i !== item)
        .indexOf(x);
    if (isGrid(box)) {
      const under = [item, ...others].find((x) => {
        const r = layout(x);
        return at.x >= r.left && at.x <= r.right && at.y >= r.top && at.y <= r.bottom;
      });
      const key = under?.dataset.sortItem ?? "";
      // Once for each tile it comes over: a tile of another size would else go to and fro under a still hand.
      if (key === over) return;
      over = key;
      if (under && under !== item) go(lane, itemsOf(lane).indexOf(under));
      else if (!under && others.every((x) => layout(x).bottom < at.y)) go(lane, others.length);
      return;
    }
    const before = others.find((x) => {
      const r = layout(x);
      return at.y < r.top + r.height / 2;
    });
    if (before) go(lane, index(before));
    else if (others.length) go(lane, index(others.at(-1)) + 1);
    else if (placeOf(item).lane !== lane) go(lane, 0);
  };
  const trail = () => {
    // Under the pointer as it was taken, and never out of the box it belongs to.
    const { rect } = ghost;
    const r = box.getBoundingClientRect();
    const within = (n, low, high) => Math.max(low, Math.min(n, Math.max(low, high)));
    const x =
      isBoard(box) || isGrid(box)
        ? within(at.x - (start.x - rect.left), r.left, r.right - rect.width)
        : rect.left;
    const y = within(at.y - (start.y - rect.top), r.top, r.bottom - rect.height);
    ghost.box.style.translate = `${x}px ${y}px`;
  };
  const tick = () => {
    const under = lanesOf(box).find((l) => {
      const r = l.getBoundingClientRect();
      return at.x >= r.left && at.x <= r.right;
    });
    if (autoscroll(under ? listOf(under) : box, at.x, at.y)) {
      trail();
      aim();
    }
    frame = requestAnimationFrame(tick);
  };
  const stop = (keep) => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", done);
    removeEventListener("pointercancel", abort);
    removeEventListener("keydown", escape, true);
    removeEventListener("blur", abort);
    cancelAnimationFrame(frame);
    dragging = false;
    if (!ghost) return;
    // The click that a browser sends after a drag is not meant.
    const swallow = (c) => (c.stopPropagation(), c.preventDefault());
    addEventListener("click", swallow, true);
    setTimeout(() => removeEventListener("click", swallow, true));
    if (held?.item === item) letDrop(!keep);
    // Let go: the copy goes the last bit to where the thing now lies.
    const copy = ghost.box;
    const land = layout(item);
    const run =
      land.width && play(copy, { translate: [copy.style.translate, `${land.x}px ${land.y}px`] });
    if (!run) return copy.remove();
    item.dataset.settling = "";
    copy.style.translate = `${land.x}px ${land.y}px`;
    run.onfinish = run.oncancel = () => {
      copy.remove();
      delete item.dataset.settling;
    };
  };
  const move = (m) => {
    if (m.pointerId !== e.pointerId) return;
    at = { x: m.clientX, y: m.clientY };
    if (!ghost) {
      if (Math.hypot(at.x - start.x, at.y - start.y) < 5) return;
      letDrop(true);
      ghost = ghostOf(item, box);
      // The box stays in the page while a card moves to another list, so the pointer is not lost with it.
      try {
        box.setPointerCapture(e.pointerId);
      } catch {
        // Nothing to hold.
      }
      pick(box, item, "pointer");
      frame = requestAnimationFrame(tick);
    }
    trail();
    aim();
  };
  const done = (u) => u.pointerId === e.pointerId && stop(true);
  const abort = () => stop(false);
  const escape = (k) => {
    if (k.key !== "Escape" || !ghost) return;
    k.preventDefault();
    k.stopPropagation();
    abort();
  };
  dragging = true;
  addEventListener("pointermove", move);
  addEventListener("pointerup", done);
  addEventListener("pointercancel", abort);
  addEventListener("keydown", escape, true);
  addEventListener("blur", abort);
});
SET.push([SORT, setSort]);

// ---- Cells to edit: the field is there and is sent with a form; the script puts a button in front of it
const cellParts = (cell) => [
  cell.querySelector(":scope > .pd-cell-button"),
  cell.querySelector(":scope > .pd-cell-input"),
];
const wrong = (input) =>
  input.dataset.type === "number" && !Number.isFinite(Number(input.value || Number.NaN));
function label(cell) {
  const [button, input] = cellParts(cell);
  if ("made" in button.dataset) write(button, input.value);
  put(button, "aria-label", words.editCell(input.getAttribute("aria-label"), input.value));
}
function setCell(cell) {
  let [button, input] = cellParts(cell);
  if (!input) return;
  if (!button) {
    button = make("button", "pd-cell-button");
    button.type = "button";
    button.dataset.made = "";
    cell.prepend(button);
  }
  if (!("editing" in cell.dataset)) {
    if (!input.hidden) input.hidden = true;
    label(cell);
  }
}
const was = new WeakMap();
function close(cell, keep, focus) {
  if (!("editing" in cell.dataset)) return;
  const [button, input] = cellParts(cell);
  delete cell.dataset.editing;
  const old = was.get(input);
  const changed = input.value !== old;
  const row = cell.closest("[data-sort-item]");
  if (
    changed &&
    (!keep ||
      wrong(input) ||
      !tell(cell, "pd:edit", {
        row: row?.dataset.sortItem,
        column: input.dataset.column,
        value: input.value,
      }))
  ) {
    input.value = old;
    resend(input);
  }
  input.removeAttribute("aria-invalid");
  input.hidden = true;
  label(cell);
  if (focus) button.focus();
}
const resend = (input) => input.dispatchEvent(new Event("input", { bubbles: true }));
on("click", (e) => {
  const button = up(e, ".pd-cell-button");
  if (!button) return;
  const cell = button.parentElement;
  const [, input] = cellParts(cell);
  if (!input) return;
  was.set(input, input.value);
  cell.dataset.editing = "";
  input.hidden = false;
  input.focus();
  input.select();
});
on("focusout", (e) => {
  if (e.target.matches?.(".pd-cell-input")) close(e.target.parentElement, true, false);
});
on("input", (e) => {
  if (!e.target.matches?.(".pd-cell-input")) return;
  if (wrong(e.target)) e.target.setAttribute("aria-invalid", "true");
  else e.target.removeAttribute("aria-invalid");
});
on("keydown", (e) => {
  const cell = up(e, ".pd-cell[data-editing]");
  if (!cell || e.isComposing) return;
  if (e.key === "Enter") {
    e.preventDefault();
    if (!wrong(e.target)) close(cell, true, true);
  } else if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    close(cell, false, true);
  }
});
on("reset", (e) =>
  setTimeout(() => {
    for (const cell of e.target.querySelectorAll(".pd-cell")) setCell(cell);
  }),
);
SET.push([".pd-cell", setCell]);

// ---- Month calendar: the events stand in a list in the page; the script draws the month from it
const months = new WeakMap();
const monthNo = (n) => dateOf(n).getUTCFullYear() * 12 + dateOf(n).getUTCMonth();
const firstOf = (m) => Date.UTC(Math.floor(m / 12), m % 12, 1) / DAY;
const weekDay = (n) => dateOf(n).getUTCDay();
const addMonth = (n, by) => {
  const m = monthNo(n) + by;
  return firstOf(m) + Math.min(dateOf(n).getUTCDate(), firstOf(m + 1) - firstOf(m)) - 1;
};
const monthParts = (box) => ({
  first: box.dataset.weekStart === "sunday" ? 0 : 1,
  now: dayOf(box.dataset.today) ?? todayNo(),
});
const eventsIn = (box) =>
  [...box.querySelectorAll(":scope > .pd-month-list > li")].map((li) => ({
    id: li.dataset.id,
    from: dayOf(li.dataset.date),
    to: dayOf(li.dataset.end || li.dataset.date),
    tone: li.dataset.tone || "primary",
    title: li.querySelector("span")?.textContent.trim() ?? li.textContent.trim(),
  }));
const shownMonth = (box) => {
  const m = /^(\d{4})-(\d\d)/.exec(box.dataset.month ?? "");
  return m ? +m[1] * 12 + (+m[2] - 1) : monthNo(monthParts(box).now);
};
/** The day that Tab comes to: the one last gone to, today, or the first of the month. */
const activeDay = (box) => {
  const m = shownMonth(box);
  const st = months.get(box);
  const { now } = monthParts(box);
  return st.picked !== undefined && monthNo(st.picked) === m
    ? st.picked
    : monthNo(now) === m
      ? now
      : firstOf(m);
};
const chipOf = (event, tab) => {
  const b = make("button", "pd-month-chip", event.title);
  b.type = "button";
  b.tabIndex = tab ? 0 : -1;
  Object.assign(b.dataset, { event: event.id, tone: event.tone });
  return b;
};
function monthView(box) {
  let view = box.querySelector(":scope > .pd-month-view");
  if (view) return view;
  view = make("div", "pd-month-view");
  const head = make("div", "pd-month-head");
  const arrow = (by, name, icon) => {
    const b = make("button", "pd-button");
    Object.assign(b, { type: "button", ariaLabel: name });
    Object.assign(b.dataset, { variant: "ghost", size: "icon-sm", step: by });
    b.append(picture(icon));
    return b;
  };
  const title = make("h3", "pd-month-title");
  title.ariaLive = "polite";
  head.append(
    arrow(-1, words.previousMonth, "chevron-left"),
    title,
    arrow(1, words.nextMonth, "chevron-right"),
  );
  view.append(head, make("div", "pd-month-grid"));
  box.append(view);
  return view;
}
function setMonth(box) {
  const st = months.get(box) ?? {};
  months.set(box, st);
  const view = monthView(box);
  const grid = view.querySelector(".pd-month-grid");
  const m = shownMonth(box);
  const all = eventsIn(box);
  const { first, now } = monthParts(box);
  const max = Number(box.dataset.max) || 3;
  const sig = JSON.stringify([m, all, first, now, max, lang()]);
  put(box, "data-ready", "");
  if (st.sig === sig && grid.firstChild) return;
  const old = st.month;
  Object.assign(st, { sig, month: m });
  const start = firstOf(m);
  const title = nameIn(start, { month: "long", year: "numeric" });
  write(view.querySelector(".pd-month-title"), title);
  const table = make("div", "pd-month-table");
  table.setAttribute("role", "grid");
  table.setAttribute("aria-label", `${box.dataset.label || words.monthCalendar}, ${title}`);
  const row = (cells) => {
    const el = make("div", "pd-month-week");
    el.setAttribute("role", "row");
    el.append(...cells);
    return el;
  };
  const from = start - ((weekDay(start) - first + 7) % 7);
  const end = firstOf(m + 1) - 1;
  const to = end + ((first + 6 - weekDay(end) + 7) % 7);
  table.append(
    row(
      Array.from({ length: 7 }, (_, i) => {
        const th = make(
          "div",
          "pd-month-weekday",
          nameIn(from + i, { weekday: "short" }).slice(0, 2),
        );
        th.setAttribute("role", "columnheader");
        th.setAttribute("aria-label", nameIn(from + i, { weekday: "long" }));
        return th;
      }),
    ),
  );
  const active = activeDay(box);
  for (let week = from; week <= to; week += 7)
    table.append(
      row(
        Array.from({ length: 7 }, (_, i) => dayCell(box, week + i, { m, all, now, max, active })),
      ),
    );
  const had = grid.contains(document.activeElement);
  grid.replaceChildren(table);
  if (had) grid.querySelector(`[data-day="${isoOf(active)}"]`)?.focus({ preventScroll: true });
  if (old !== undefined && old !== m) {
    const far = number(grid, "--m-slide") * (m < old ? -1 : 1);
    play(grid, { opacity: [0, 1], translate: [`${far}px 0`, "0 0"] }, "--m-pop", "--ease");
  }
}
function dayCell(box, d, { m, all, now, max, active }) {
  const here = d === active;
  const events = all.filter((e) => e.from <= d && e.to >= d);
  // One more line for "+n" costs the room of an event, so a day that is over by one shows all of them.
  const fits = events.length <= max ? events.length : Math.max(0, max - 1);
  const cell = make("div", "pd-month-day");
  cell.setAttribute("role", "gridcell");
  cell.dataset.day = isoOf(d);
  cell.tabIndex = here ? 0 : -1;
  if (monthNo(d) !== m) cell.dataset.outside = "";
  const long = { weekday: "long", day: "numeric", month: "long" };
  // Its name comes from what is in it, so the names of the events that show belong to it.
  const said = `${nameIn(d, { ...long, year: "numeric" })}${d === now ? words.isToday : ""}${events.length ? words.events(events.length) : ""}`;
  if (d === now) cell.setAttribute("aria-current", "date");
  const date = make("span", "pd-month-date", String(dateOf(d).getUTCDate()));
  date.ariaHidden = "true";
  cell.append(make("span", "pd-sr-only", said), date);
  if (!events.length) return cell;
  const more = (text, name) => {
    const id = `${idOf(box)}-${isoOf(d)}-${name}`;
    const b = make("button", `pd-month-chip pd-month-${name}`, text);
    b.type = "button";
    b.tabIndex = here ? 0 : -1;
    b.setAttribute("popovertarget", id);
    b.setAttribute("aria-expanded", "false");
    b.setAttribute(
      "aria-label",
      `${text}: ${words.allEvents(events.length, nameIn(d, { day: "numeric", month: "long" }))}`,
    );
    const pop = make("div", "pd-popover pd-month-popover");
    pop.id = id;
    pop.popover = "auto";
    pop.dataset.align = "center";
    const heading = make("h3", "pd-popover-title", nameIn(d, long));
    const list = make("div", "pd-month-events");
    list.append(...events.map((e) => chipOf(e, true)));
    pop.append(heading, list);
    return [b, pop];
  };
  const names = make("div", "pd-month-events pd-month-names");
  names.append(...events.slice(0, fits).map((e) => chipOf(e, here)));
  if (events.length > fits) {
    const [b, pop] = more(`+${events.length - fits}`, "more");
    names.append(b);
    cell.append(names, pop);
  } else cell.append(names);
  // A phone has no room for names: the number opens them.
  cell.append(...more(String(events.length), "count"));
  return cell;
}
/** To another day: the month turns if it must, and Tab comes back to this one. */
function goDay(box, d) {
  const st = months.get(box);
  st.picked = d;
  const m = monthNo(d);
  if (m !== shownMonth(box)) turnMonth(box, m);
  else
    for (const cell of box.querySelectorAll(".pd-month-day")) {
      const here = cell.dataset.day === isoOf(d);
      cell.tabIndex = here ? 0 : -1;
      for (const b of cell.querySelectorAll(":scope > .pd-month-chip, .pd-month-names > button"))
        b.tabIndex = here ? 0 : -1;
    }
}
function turnMonth(box, m) {
  box.dataset.month = isoOf(firstOf(m)).slice(0, 7);
  setMonth(box);
  tell(box, "pd:month", { month: box.dataset.month });
}
on("click", (e) => {
  const box = up(e, ".pd-month");
  if (!box || !months.has(box)) return;
  const arrow = up(e, ".pd-month-head [data-step]");
  if (arrow) return turnMonth(box, shownMonth(box) + Number(arrow.dataset.step));
  const event = up(e, "button[data-event]");
  if (event) return void tell(box, "pd:event", { id: event.dataset.event });
  const cell = up(e, ".pd-month-day");
  if (!cell || up(e, "button, .pd-popover")) return;
  const d = dayOf(cell.dataset.day);
  tell(box, "pd:day", { date: cell.dataset.day });
  goDay(box, d);
});
on("keydown", (e) => {
  // Only the day itself: its events and their popup answer their own keys.
  if (!e.target.matches?.(".pd-month-day")) return;
  const box = e.target.closest(".pd-month");
  const d = dayOf(e.target.dataset.day);
  const { first } = monthParts(box);
  const back = (weekDay(d) - first + 7) % 7;
  const to = {
    ArrowLeft: d - 1,
    ArrowRight: d + 1,
    ArrowUp: d - 7,
    ArrowDown: d + 7,
    Home: d - back,
    End: d - back + 6,
    PageUp: addMonth(d, e.shiftKey ? -12 : -1),
    PageDown: addMonth(d, e.shiftKey ? 12 : 1),
  }[e.key];
  if (to !== undefined) {
    goDay(box, to);
    box.querySelector(`.pd-month-day[data-day="${isoOf(to)}"]`)?.focus();
  } else if (e.key === "Enter" || e.key === " ")
    tell(box, "pd:day", { date: e.target.dataset.day });
  else return;
  e.preventDefault();
});
SET.push([".pd-month", setMonth]);
WATCH.push("data-date", "data-end", "data-tone");

// ---- Gantt: a bar says its days; where it lies follows from them
const AIR = 7;
const plans = new WeakMap();
const barsOf = (box) => [...box.querySelectorAll(".pd-gantt-bar")];
const daysOf = (bar) => [dayOf(bar.dataset.start), dayOf(bar.dataset.end)];
const spanWords = (a, b) =>
  words.dates(
    `${dateOf(a).getUTCDate()} ${nameIn(a, { month: "short" })}`,
    `${dateOf(b).getUTCDate()} ${nameIn(b, { month: "short" })} ${dateOf(b).getUTCFullYear()}`,
  );
const lay = (bar, from, by = 0) => {
  const [a, b] = daysOf(bar);
  bar.style.setProperty("--pd-at", a + by - from);
  bar.style.setProperty("--pd-len", Math.max(b - a + 1, 1));
  put(bar, "aria-label", `${bar.dataset.name}, ${spanWords(a + by, b + by)}`);
  write(bar.firstElementChild, by ? spanWords(a + by, b + by) : bar.dataset.name);
};
function setGantt(box) {
  const bars = barsOf(box);
  const sheet = box.querySelector(".pd-gantt-sheet");
  const scroller = box.querySelector(".pd-gantt-box");
  if (!sheet || !scroller) return;
  const now = dayOf(box.dataset.today) ?? todayNo();
  const all = bars.flatMap(daysOf);
  const old = plans.get(box);
  // It only grows. A bar moved to the edge makes more room and does not pull the others along.
  const from = Math.min(...(all.length ? all : [now]).map((d) => d - AIR), old?.from ?? Infinity);
  const to = Math.max(...(all.length ? all : [now]).map((d) => d + AIR), old?.to ?? -Infinity);
  plans.set(box, { from, to, now });
  const width = Number(box.dataset.dayWidth) || 32;
  const n = to - from + 1;
  box.style.setProperty("--pd-day", `${width}px`);
  box.style.setProperty("--pd-days", n);
  box.style.setProperty("--pd-today", now - from);
  let head = sheet.querySelector(":scope > .pd-gantt-days");
  if (!head) {
    head = make("div", "pd-gantt-days");
    head.ariaHidden = "true";
    sheet.prepend(head);
  }
  if (head.dataset.from !== String(from) || head.children.length !== n + 1) {
    head.dataset.from = from;
    head.replaceChildren(
      make("div", "pd-gantt-name"),
      ...Array.from({ length: n }, (_, i) => {
        const d = from + i;
        const date = dateOf(d).getUTCDate();
        const el = make("div", "pd-gantt-day");
        if (weekDay(d) === 0 || weekDay(d) === 6) el.dataset.weekend = "";
        if (d === now) el.dataset.today = "";
        el.append(
          make("span", "", i === 0 || date === 1 ? nameIn(d, { month: "short" }) : ""),
          String(date),
        );
        return el;
      }),
    );
  }
  for (const line of box.querySelectorAll(".pd-gantt-today")) {
    const out = now < from || now > to;
    if (line.hidden !== out) line.hidden = out;
  }
  for (const bar of bars) {
    if (carried?.bar === bar) continue;
    lay(bar, from);
    give(bar, "aria-roledescription", words.taskBar);
  }
  // On the first picture today is in sight; later, days that are added at the start push nothing out of place.
  if (!old) scroller.scrollLeft = Math.max(0, (now - from - 2) * width);
  else if (old.from > from) scroller.scrollLeft += (old.from - from) * width;
  put(box, "data-ready", "");
}
let carried = null;
function moveBar(bar, by) {
  const box = bar.closest(".pd-gantt");
  const [a, b] = daysOf(bar).map((d) => d + by);
  const detail = { id: bar.dataset.id, start: isoOf(a), end: isoOf(b), days: by };
  if (!tell(bar, "pd:move", detail)) return;
  Object.assign(bar.dataset, { start: detail.start, end: detail.end });
  const line = bar.closest("li");
  for (const [which, v] of [
    ["start", detail.start],
    ["end", detail.end],
  ]) {
    const input = line?.querySelector(`input[data-gantt="${which}"]`);
    if (input) input.value = v;
  }
  setGantt(box);
  const status = box.querySelector('[role="status"]');
  if (status) status.textContent = `${bar.dataset.name}, ${spanWords(a, b)}`;
}
function letBar(commit) {
  if (!carried) return;
  const { bar, by } = carried;
  carried = null;
  delete bar.dataset.held;
  if (commit && by) moveBar(bar, by);
  else lay(bar, plans.get(bar.closest(".pd-gantt")).from);
}
on("pointerdown", (e) => {
  const bar = up(e, ".pd-gantt-bar");
  if (!bar || off(bar) || e.button !== 0 || carried) return;
  carried = { bar, id: e.pointerId, x: e.clientX, by: 0, moved: false };
  bar.dataset.held = "";
  bar.setPointerCapture?.(e.pointerId);
});
on("pointermove", (e) => {
  if (!carried || e.pointerId !== carried.id) return;
  const dx = e.clientX - carried.x;
  carried.moved ||= Math.abs(dx) > 4;
  if (!carried.moved) return;
  const box = carried.bar.closest(".pd-gantt");
  carried.by = Math.round(dx / (Number(box.dataset.dayWidth) || 32));
  lay(carried.bar, plans.get(box).from, carried.by);
});
on("pointerup", (e) => e.pointerId === carried?.id && letBar(true));
// A cancelled pointer moves nothing.
on("pointercancel", (e) => e.pointerId === carried?.id && letBar(false));
on(
  "keydown",
  (e) => {
    if (e.key === "Escape" && carried) {
      e.preventDefault();
      e.stopPropagation();
      return letBar(false);
    }
    const bar = up(e, ".pd-gantt-bar");
    const by = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[e.key];
    if (!bar || off(bar) || by === undefined) return;
    e.preventDefault();
    moveBar(bar, by);
    bar.scrollIntoView({ block: "nearest", inline: "nearest" });
  },
  true,
);
SET.push([".pd-gantt", setGantt]);
WATCH.push("data-start", "data-today");

// ---- Panels whose border is pulled. A panel says its part of the whole in --pd-size, in percent
const panelsOf = (group) => [...group.querySelectorAll(":scope > .pd-resizable-panel")];
const sizeOf = (p) => Number.parseFloat(p.style.getPropertyValue("--pd-size"));
const limit = (p, which, or) => Number.parseFloat(p.dataset[which] ?? or);
/** How far the border after the first of the two can go. */
const reach = (a, b) => {
  const both = sizeOf(a) + sizeOf(b);
  return [
    Math.max(limit(a, "min", 0), both - limit(b, "max", 100)),
    Math.min(limit(a, "max", 100), both - limit(b, "min", 0)),
  ];
};
const handles = (group) => [...group.querySelectorAll(":scope > .pd-resizable-handle")];
function setResizable(group) {
  const panels = panelsOf(group);
  const unsized = panels.filter((p) => Number.isNaN(sizeOf(p)));
  const taken = panels.reduce((n, p) => n + (sizeOf(p) || 0), 0);
  for (const p of unsized)
    p.style.setProperty("--pd-size", Math.max(0, 100 - taken) / unsized.length);
  const upright = group.dataset.orientation === "vertical";
  for (const h of handles(group)) {
    const a = h.previousElementSibling;
    const b = h.nextElementSibling;
    if (!a || !b) continue;
    const [min, max] = reach(a, b);
    give(h, "role", "separator");
    give(h, "tabindex", "0");
    give(h, "aria-label", words.resize);
    put(h, "aria-orientation", upright ? "horizontal" : "vertical");
    put(h, "aria-controls", idOf(a));
    put(h, "aria-valuemin", String(Math.round(min)));
    put(h, "aria-valuemax", String(Math.round(max)));
    put(h, "aria-valuenow", String(Math.round(sizeOf(a))));
  }
}
function resize(h, to) {
  const group = h.parentElement;
  const a = h.previousElementSibling;
  const b = h.nextElementSibling;
  const both = sizeOf(a) + sizeOf(b);
  const [min, max] = reach(a, b);
  const next = Math.max(min, Math.min(max, to));
  if (Math.abs(next - sizeOf(a)) < 0.001) return;
  a.style.setProperty("--pd-size", next);
  b.style.setProperty("--pd-size", both - next);
  setResizable(group);
  tell(group, "pd:resize", { sizes: panelsOf(group).map(sizeOf) });
}
on("keydown", (e) => {
  const h = up(e, ".pd-resizable-handle");
  if (!h || e.target !== h) return;
  const upright = h.parentElement.dataset.orientation === "vertical";
  const [less, more] = upright ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  const now = sizeOf(h.previousElementSibling);
  const to = { [less]: now - 5, [more]: now + 5, Home: 0, End: 100 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  resize(h, to);
});
on("pointerdown", (e) => {
  const h = up(e, ".pd-resizable-handle");
  if (!h || e.button !== 0) return;
  e.preventDefault();
  h.focus({ preventScroll: true });
  const group = h.parentElement;
  const upright = group.dataset.orientation === "vertical";
  const at = (x) => (upright ? x.clientY : x.clientX);
  const all = panelsOf(group);
  const px = all.reduce((n, p) => n + (upright ? p.offsetHeight : p.offsetWidth), 0);
  const part = all.reduce((n, p) => n + sizeOf(p), 0) / px;
  const start = at(e);
  const size = sizeOf(h.previousElementSibling);
  h.setPointerCapture?.(e.pointerId);
  h.dataset.dragging = "";
  const move = (m) => m.pointerId === e.pointerId && resize(h, size + (at(m) - start) * part);
  const stop = () => {
    delete h.dataset.dragging;
    h.removeEventListener("pointermove", move);
  };
  h.addEventListener("pointermove", move);
  h.addEventListener("lostpointercapture", stop, { once: true });
});
SET.push([".pd-resizable", setResizable]);
