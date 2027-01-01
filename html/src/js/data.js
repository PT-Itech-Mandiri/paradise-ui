// Data table, tags, tree, stat, meter, chart and heatmap. build.ts puts this inside the core's closure.
Object.assign(words, {
  onPage: (noun) => `${noun} on a page`,
  perPage: (n) => `${n} / page`,
  earlier: "Earlier weeks",
  later: "Later weeks",
  less: "Less",
  more: "More",
  notYet: "Not yet",
  span: (from, to) => `${from} to ${to}`,
  onDay: (n, unit, day) => `${n || "No"} ${unit} on ${day}`,
  streak: (now, best) => `${now} ${now === 1 ? "day" : "days"} in a row, ${best} at best`,
});
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const plainNumber = (text) => {
  const s = String(text).replaceAll(",", "").trim();
  return s && Number.isFinite(Number(s)) ? Number(s) : null;
};
/** Room that opens or closes: the box stays what it is, and glides between nothing and that. */
const running = new WeakMap();
function fold(box, open, done) {
  running.get(box)?.cancel();
  const full = { height: `${box.scrollHeight}px`, opacity: 1 };
  const shut = { height: "0px", opacity: 0 };
  box.dataset.moving = "";
  const run = play(box, open ? [shut, full] : [full, shut]);
  const end = () => {
    delete box.dataset.moving;
    done?.();
  };
  if (!run) return end();
  running.set(box, run);
  run.onfinish = end;
}

// ---- Data table: rows that sort, are chosen and come in numbered pages
const tables = new WeakMap();
const bodyOf = (box) => box.querySelector(".pd-table > tbody");
const rowsOf = (body) => [...body.rows].filter((r) => !r.classList.contains("pd-row-detail"));
const detailOf = (row) =>
  row.nextElementSibling?.classList.contains("pd-row-detail") ? row.nextElementSibling : null;
const pickOf = (row) => row.querySelector(".pd-data-table-pick > .pd-checkbox");
const hide = (el, yes) => el.hidden !== yes && (el.hidden = yes);
const stateOf = (box) => {
  let s = tables.get(box);
  if (!s) tables.set(box, (s = { born: new WeakMap(), next: 0, page: 1, size: null, sort: null }));
  return s;
};
const sortKey = (row, i) => row.cells[i]?.dataset.sort ?? row.cells[i]?.textContent.trim() ?? "";
function ordered(s, rows) {
  const by = [...rows].sort((a, b) => s.born.get(a) - s.born.get(b));
  // By the heading itself, not its place: columns can be moved.
  if (!s.sort?.th.isConnected) return by;
  const { th, down } = s.sort;
  const at = th.cellIndex;
  return by.sort((a, b) => {
    const [x, y] = [sortKey(a, at), sortKey(b, at)];
    const [m, n] = [plainNumber(x), plainNumber(y)];
    return (
      (down ? -1 : 1) *
      (m !== null && n !== null ? m - n : x.localeCompare(y, root.lang || "en", { numeric: true }))
    );
  });
}
/** The head and the foot follow what the rows are now. */
function setTable(box) {
  const body = bodyOf(box);
  if (!body) return;
  const s = stateOf(box);
  let rows = rowsOf(body);
  let fresh = false;
  for (const r of rows)
    if (!s.born.has(r)) {
      s.born.set(r, s.next++);
      fresh = true;
    }
  // A new set of rows starts at page one.
  if (fresh && s.count !== undefined) s.page = 1;
  s.count = rows.length;
  // Only when it is sorted, or no longer: a row put in by somebody else stays where it was put.
  const want = s.sort || s.restore ? ordered(s, rows) : rows;
  s.restore = false;
  if (want.some((r, i) => r !== rows[i])) {
    const all = want.flatMap((r) => [r, detailOf(r)].filter(Boolean));
    for (const r of all) body.append(r);
    rows = want;
  }
  const size = s.size ?? Number(box.dataset.size || 0);
  const last = size ? Math.max(1, Math.ceil(rows.length / size)) : 1;
  s.page = Math.min(Math.max(1, s.page), last);
  let seen = 0;
  const here = [];
  rows.forEach((r, i) => {
    const out = Boolean(size) && (i < (s.page - 1) * size || i >= s.page * size);
    hide(r, out);
    const more = detailOf(r);
    if (more) hide(more, out);
    const pick = pickOf(r);
    if (pick) r.toggleAttribute("data-selected", pick.checked);
    if (out) return;
    r.toggleAttribute("data-even", seen++ % 2 === 1);
    if (pick) here.push(pick);
  });
  const all = box.querySelector(".pd-row-all");
  if (all) {
    const n = here.filter((x) => x.checked).length;
    all.checked = n > 0 && n === here.length;
    all.indeterminate = n > 0 && n < here.length;
  }
  const empty = box.querySelector(".pd-data-table-empty");
  if (empty) hide(empty, rows.length > 0);
  if (box.dataset.size) foot(box, s, rows.length, size);
}
function foot(box, s, total, size) {
  let bar = box.querySelector(":scope > .pd-pagination");
  if (!bar) box.append((bar = make("div", "pd-pagination")));
  if (!total) return bar.firstChild && bar.replaceChildren();
  const noun = box.dataset.noun || "rows";
  let list = bar.querySelector(".pd-pages");
  if (!list) {
    const side = make("div", "pd-data-table-count");
    const count = make("span", "pd-pagination-count");
    count.setAttribute("aria-live", "polite");
    const pick = make("select", "pd-select");
    pick.dataset.size = "sm";
    pick.setAttribute("aria-label", words.onPage(noun));
    const sizes = (box.dataset.sizes || "10,25,50").split(",").map(Number);
    for (const n of [...new Set([...sizes, size])].sort((a, b) => a - b))
      pick.add(new Option(words.perPage(n), String(n), false, n === size));
    side.append(count, pick);
    list = make("nav", "pd-pages");
    // A page can have more lists than one: each says which it turns.
    const of = box.querySelector("table")?.getAttribute("aria-label");
    if (of) list.setAttribute("aria-label", `${words.pages}, ${of}`);
    bar.replaceChildren(side, list);
    s.drawn = "";
  }
  const now = `${s.page}/${total}/${size}`;
  if (s.drawn === now) return;
  s.drawn = now;
  pages(bar, {
    page: s.page,
    total,
    size,
    noun,
    go: (page) => turnTo(box, () => (s.page = page)),
  });
}
/** Rows that stay glide to their new place, the others fade in. Too many to follow, and the table fades as one. */
function turnTo(box, change) {
  const body = bodyOf(box);
  const shown = () => [...body.rows].filter((r) => r.checkVisibility?.() ?? !r.hidden);
  const old = new Map(shown().map((r) => [r, r.getBoundingClientRect().top]));
  change();
  setTable(box);
  const now = shown();
  const fresh = now.filter((r) => !old.has(r)).length;
  if (now.length > 12 || fresh * 2 > now.length)
    return play(body, [{ opacity: 0.35 }, { opacity: 1 }], "--m-pop", "--ease");
  for (const r of now) {
    const was = old.get(r);
    if (was === undefined) play(r, [{ opacity: 0.35 }, { opacity: 1 }], "--m-pop", "--ease");
    else {
      const far = was - r.getBoundingClientRect().top;
      if (Math.abs(far) >= 1)
        play(r, [{ transform: `translateY(${far}px)` }, { transform: "none" }]);
    }
  }
}
const chosenIn = (box) =>
  rowsOf(bodyOf(box)).flatMap((r) => (pickOf(r)?.checked ? [pickOf(r).value] : []));
on("click", (e) => {
  const sort = up(e, ".pd-data-table button.pd-sort");
  if (sort) {
    const box = sort.closest(".pd-data-table");
    const s = stateOf(box);
    const th = sort.closest("th");
    const at = th.cellIndex;
    const next = s.sort?.th !== th ? { th, down: false } : s.sort.down ? null : { th, down: true };
    for (const other of th.parentElement.cells)
      if (other.querySelector("button.pd-sort"))
        put(
          other,
          "aria-sort",
          next && other === th ? (next.down ? "descending" : "ascending") : "none",
        );
    turnTo(box, () => {
      s.restore = !next;
      s.sort = next;
      s.page = 1;
    });
    return tell(box, "pd:sort", { column: at, down: next?.down ?? null });
  }
  const more = up(e, ".pd-row-more");
  if (more) {
    const detail = detailOf(more.closest("tr"));
    const box = detail?.querySelector(".pd-row-detail-fold");
    if (!box) return;
    const open = more.getAttribute("aria-expanded") !== "true";
    put(more, "aria-expanded", String(open));
    if (open) detail.dataset.open = "";
    return fold(box, open, () => !open && delete detail.dataset.open);
  }
  const row = up(e, ".pd-data-table[data-rows] tbody > tr:not(.pd-row-detail)");
  if (row && !up(e, "a, button, input, select, label"))
    tell(row, "pd:row", { value: pickOf(row)?.value ?? row.dataset.value });
});
on("change", (e) => {
  const box = up(e, ".pd-data-table");
  if (!box) return;
  const t = e.target;
  if (t.matches(".pd-data-table-count > .pd-select")) {
    const s = stateOf(box);
    return turnTo(box, () => Object.assign(s, { size: Number(t.value), page: 1 }));
  }
  if (t.matches(".pd-row-all")) {
    for (const r of rowsOf(bodyOf(box))) {
      const pick = !r.hidden && pickOf(r);
      if (pick && !pick.disabled) pick.checked = t.checked;
    }
  } else if (!t.matches(".pd-data-table-pick > .pd-checkbox")) return;
  setTable(box);
  tell(box, "pd:change", { chosen: chosenIn(box) });
});
SET.push([".pd-data-table", setTable]);
// Rows that a script takes away change the body only, so it counts as part of the table.
SET.push([".pd-data-table .pd-table > tbody", (b) => setTable(b.closest(".pd-data-table"))]);

// ---- Tags: they come, and those that are taken away close their room
const tagLists = new WeakSet();
const tagsSeen = new WeakSet();
const gapOf = (list) => Number.parseFloat(getComputedStyle(list).columnGap) || 0;
const shutTag = (tag) => ({
  width: "0px",
  paddingLeft: "0px",
  paddingRight: "0px",
  borderLeftWidth: "0px",
  borderRightWidth: "0px",
  marginRight: `${-gapOf(tag.parentElement)}px`,
  opacity: 0,
});
const openTag = (tag) => {
  const now = getComputedStyle(tag);
  return {
    width: `${tag.offsetWidth}px`,
    paddingLeft: now.paddingLeft,
    paddingRight: now.paddingRight,
    borderLeftWidth: now.borderLeftWidth,
    borderRightWidth: now.borderRightWidth,
    marginRight: "0px",
    opacity: 1,
  };
};
function setTags(list) {
  for (const tag of list.children) {
    if (tagsSeen.has(tag)) continue;
    tagsSeen.add(tag);
    if (!tagLists.has(list)) continue;
    tag.dataset.moving = "";
    const run = play(tag, [shutTag(tag), openTag(tag)]);
    if (run) run.onfinish = () => delete tag.dataset.moving;
    else delete tag.dataset.moving;
  }
  tagLists.add(list);
}
on("click", (e) => {
  const x = up(e, '.pd-tag-remove[type="button"]');
  const tag = x?.closest(".pd-tag");
  if (!tag || !tell(tag, "pd:remove", { value: x.value })) return;
  if (tag.contains(document.activeElement)) {
    const all = [...(tag.parentElement?.querySelectorAll(".pd-tag-remove") ?? [])];
    const at = all.indexOf(x);
    (all[at + 1] ?? all[at - 1])?.focus({ preventScroll: true });
  }
  tag.inert = true;
  tag.dataset.moving = "";
  const run = play(tag, [openTag(tag), shutTag(tag)]);
  if (run) run.onfinish = () => tag.remove();
  else tag.remove();
});
SET.push([".pd-tag-list", setTags]);

// ---- Tree: up and down go a line, right opens, left closes or goes to the folder, a letter jumps
const itemsOf = (tree) => [...tree.querySelectorAll('[role="treeitem"]')];
const isFolder = (li) => li.hasAttribute("aria-expanded");
const isOpen = (li) => li.getAttribute("aria-expanded") === "true";
const groupOf = (li) => li.querySelector(':scope > [role="group"]');
const folderOf = (li) => li.parentElement.closest('[role="treeitem"]');
const inSight = (li) => {
  for (let p = folderOf(li); p; p = folderOf(p)) if (!isOpen(p)) return false;
  return true;
};
const nameOf = (li) =>
  (li.querySelector(":scope > .pd-tree-row > .pd-tree-name") ?? li).textContent
    .trim()
    .toLowerCase();
const stops = new WeakMap();
function setStop(tree, to) {
  stops.set(tree, to);
  for (const li of itemsOf(tree)) put(li, "tabindex", li === to ? "0" : "-1");
}
function setTree(tree) {
  give(tree, "role", "tree");
  const all = itemsOf(tree);
  for (const li of all) {
    const round = li.parentElement;
    if (round !== tree) give(round, "role", "group");
    const same = [...round.children].filter((x) => x.matches('[role="treeitem"]'));
    let level = 1;
    for (let p = folderOf(li); p; p = folderOf(p)) level += 1;
    put(li, "aria-level", String(level));
    put(li, "aria-posinset", String(same.indexOf(li) + 1));
    put(li, "aria-setsize", String(same.length));
    give(li, "aria-selected", "false");
  }
  const lines = all.filter(inSight);
  const to = [stops.get(tree), tree.querySelector('[aria-selected="true"]')].find((x) =>
    lines.includes(x),
  );
  setStop(tree, to ?? lines[0]);
}
function turnFolder(li, open) {
  const group = groupOf(li);
  if (!group || isOpen(li) === open) return;
  // It keeps its room while it closes: the stylesheet hides only what does not move.
  group.dataset.moving = "";
  put(li, "aria-expanded", String(open));
  fold(group, open);
}
function choose(li) {
  const tree = li.closest(".pd-tree");
  for (const x of itemsOf(tree)) put(x, "aria-selected", String(x === li));
  tell(li, "pd:change", { value: li.dataset.value ?? li.id });
}
on("click", (e) => {
  const li = up(e, ".pd-tree-row")?.parentElement;
  const tree = li?.closest(".pd-tree");
  if (!tree) return;
  if (isFolder(li)) turnFolder(li, !isOpen(li));
  setStop(tree, li);
  li.focus({ preventScroll: true, focusVisible: false });
  choose(li);
});
on("focusin", (e) => {
  const tree = e.target.matches?.('.pd-tree [role="treeitem"]') && e.target.closest(".pd-tree");
  if (tree) setStop(tree, e.target);
});
on("keydown", (e) => {
  const li = e.target;
  if (!li.matches?.('.pd-tree [role="treeitem"]')) return;
  const tree = li.closest(".pd-tree");
  const lines = itemsOf(tree).filter(inSight);
  const at = lines.indexOf(li);
  let to = null;
  if (e.key === "ArrowDown") to = lines[at + 1] ?? li;
  else if (e.key === "ArrowUp") to = lines[at - 1] ?? li;
  else if (e.key === "Home") to = lines[0];
  else if (e.key === "End") to = lines.at(-1);
  else if (e.key === "ArrowRight") {
    to = isOpen(li) ? (groupOf(li)?.querySelector(':scope > [role="treeitem"]') ?? li) : li;
    if (isFolder(li) && !isOpen(li)) turnFolder(li, true);
  } else if (e.key === "ArrowLeft") {
    to = isOpen(li) ? li : (folderOf(li) ?? li);
    if (isOpen(li)) turnFolder(li, false);
  } else if (e.key === "Enter" || e.key === " ") {
    if (isFolder(li)) turnFolder(li, !isOpen(li));
    choose(li);
    to = li;
  } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const letter = e.key.toLowerCase();
    to = [...lines.slice(at + 1), ...lines.slice(0, at)].find((x) => nameOf(x).startsWith(letter));
  }
  if (!to) return;
  e.preventDefault();
  setStop(tree, to);
  to.focus();
});
SET.push([".pd-tree", setTree]);

// ---- A number that changes: it comes from below when it grew, from above when it shrank
const shownNumbers = new WeakMap();
function setFigure(el) {
  const now = el.textContent.trim();
  const was = shownNumbers.get(el);
  shownNumbers.set(el, now);
  if (was === undefined || was === now) return;
  const figure = el.closest(".pd-stat-figure");
  if (figure) {
    figure.toggleAttribute("data-long", now.length > 7);
    figure.style.setProperty("--long", now.length);
  }
  const size = (text) => Number.parseFloat(text.replaceAll(/[^\d.-]/g, ""));
  const far = number(el, "--m-slide") * (size(now) < size(was) ? -0.45 : 0.45);
  for (const a of el.getAnimations?.() ?? []) a.cancel();
  play(
    el,
    [
      { opacity: 0, transform: `translateY(${far}px)` },
      { opacity: 1, transform: "none" },
    ],
    "--m-pop",
    "--ease",
  );
}
SET.push([".pd-stat-number", setFigure]);

// ---- Meter: how full is read from aria-valuenow
function setMeter(m) {
  const [at, min, max] = ["now", "min", "max"].map((k) => m.getAttribute(`aria-value${k}`));
  const from = Number(min ?? 0);
  const part = ((Number(at) - from) / (Number(max ?? 100) - from)) * 100;
  if (Number.isFinite(part)) m.style.setProperty("--pd-value", Math.max(0, Math.min(100, part)));
}
SET.push([".pd-meter", setMeter]);

// ---- Charts: drawn in SVG from the table or the list in the figure
const charts = new WeakMap();
const NS = "http://www.w3.org/2000/svg";
const draw = (name, attrs, into) => {
  const el = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  into?.append(el);
  return el;
};
const colourOf = (color, i) => color || `var(--chart-${(i % 5) + 1})`;
/** A step between the numbers of an axis that a person would choose, so that four of them hold the range. */
function axisTicks(low, high) {
  const raw = (high - low) / 4 || 1;
  const digits = Math.floor(Math.log10(raw)) + 1;
  const scale = digits === 1 ? 0.1 : 0.05;
  const step = Number(
    (Math.ceil(raw / 10 ** digits / scale - 1e-9) * scale * 10 ** digits).toPrecision(12),
  );
  const first = Math.floor(low / step);
  const count = Math.max(low < 0 ? 0 : 4, Math.ceil(high / step) - first);
  return Array.from({ length: count + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}
/** A soft line through the points that never goes past one: monotone in x. */
function curve(points) {
  const n = points.length;
  if (n < 3) return points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join("");
  const dx = points.slice(1).map((p, i) => p[0] - points[i][0]);
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / dx[i]);
  const m = points.map((_, i) => {
    if (!i || i === n - 1) return 0;
    const [a, b] = [slope[i - 1], slope[i]];
    const mid = (a * dx[i] + b * dx[i - 1]) / (dx[i - 1] + dx[i]);
    return (
      (Math.sign(a) + Math.sign(b)) * Math.min(Math.abs(a), Math.abs(b), Math.abs(mid) / 2) || 0
    );
  });
  m[0] = (3 * slope[0] - m[1]) / 2;
  m[n - 1] = (3 * slope[n - 2] - m[n - 2]) / 2;
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [[x0, y0], [x1, y1]] = [points[i], points[i + 1]];
    const third = dx[i] / 3;
    d += `C${x0 + third},${y0 + third * m[i]} ${x1 - third},${y1 - third * m[i + 1]} ${x1},${y1}`;
  }
  return d;
}
const amount = (cell) =>
  plainNumber(cell.dataset?.value ?? cell.textContent) ??
  plainNumber(cell.textContent.replaceAll(/[^\d.,-]/g, "")) ??
  0;
function readChart(fig) {
  if (fig.dataset.kind === "donut") {
    const parts = [...fig.querySelectorAll(".pd-chart-parts > li")].map((li, i) => ({
      label: li.querySelector(".pd-chart-name")?.textContent ?? "",
      text: li.querySelector("b")?.textContent ?? li.dataset.value,
      value: Number(li.dataset.value) || 0,
      color: colourOf(li.dataset.color, i),
    }));
    return { parts };
  }
  const table = fig.querySelector(".pd-chart-data table");
  if (!table?.tHead) return null;
  const series = [...table.tHead.rows[0].cells].slice(1).map((th, i) => ({
    label: th.textContent.trim(),
    color: colourOf(th.dataset.color, i),
  }));
  const rows = [...(table.tBodies[0]?.rows ?? [])].map((tr) => {
    const [head, ...cells] = tr.cells;
    return {
      x: head.textContent.trim(),
      values: cells.map(amount),
      texts: cells.map((c) => c.textContent.trim()),
    };
  });
  return { series, rows };
}
const key = (color) => {
  const el = make("span", "pd-chart-key");
  el.ariaHidden = "true";
  el.style.setProperty("--pd-colour", color);
  return el;
};
/** Grows in, once. Nothing moves with --motion: 0 or for who asked for less movement. */
const rise = (el, frames, ms) => {
  const time = calm.matches ? 0 : ms * Number(value(el, "--motion") || 1);
  if (time) el.animate(frames, { duration: time, easing: "ease" });
};
function plotBars(fig, svg, c) {
  const { series, rows, band, left, y, stacked } = c;
  const k = stacked ? 1 : series.length;
  const offset = band * 0.28;
  let width = (band - 2 * offset - 2 * (k - 1)) / k;
  if (width > 1) width = Math.floor(width);
  const wide = Math.min(width, 36);
  const below = rows.map(() => [0, 0]);
  series.forEach((s, i) => {
    rows.forEach((row, j) => {
      const v = row.values[i] ?? 0;
      const side = v < 0 ? 1 : 0;
      const from = stacked ? below[j][side] : 0;
      if (stacked) below[j][side] += v;
      const [a, b] = [y(from + v), y(from)];
      const [top, high] = [Math.min(a, b), Math.abs(a - b)];
      if (!high) return;
      const x =
        left +
        band * j +
        offset +
        (stacked ? 0 : (width + 2) * i) +
        Math.max(0, (width - wide) / 2);
      const r = !stacked || i === series.length - 1 ? Math.min(3, high, wide / 2) : 0;
      const bar = draw(
        "path",
        {
          class: "pd-chart-bar",
          d: `M${x},${top + high}V${top + r}Q${x},${top} ${x + r},${top}H${x + wide - r}Q${x + wide},${top} ${x + wide},${top + r}V${top + high}Z`,
          style: `fill:${s.color}`,
        },
        svg,
      );
      if (c.anew) rise(bar, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 450);
    });
  });
}
function plotLines(fig, svg, c) {
  const { series, rows, xs, y, area } = c;
  const all = draw("g", {}, svg);
  series.forEach((s, i) => {
    const points = rows.map((row, j) => [xs[j], y(row.values[i] ?? 0)]);
    if (!points.length) return;
    const line = curve(points);
    if (area)
      draw(
        "path",
        {
          class: "pd-chart-area",
          d: `${line}L${xs.at(-1)},${y(0)}L${xs[0]},${y(0)}Z`,
          style: `fill:${s.color}`,
        },
        all,
      );
    draw("path", { class: "pd-chart-line", d: line, style: `stroke:${s.color}` }, all);
  });
  if (c.anew)
    rise(
      all,
      [
        { clipPath: "inset(-10px 100% -10px -10px)" },
        { clipPath: "inset(-10px -10px -10px -10px)" },
      ],
      500,
    );
}
function plot(fig, c, anew) {
  const box = c.box;
  const [width, height] = [box.clientWidth, box.clientHeight];
  if (!width) return;
  c.width = width;
  const { series, rows } = c.data;
  const kind = fig.dataset.kind;
  const stacked = kind === "bar" && "stacked" in fig.dataset;
  const lang = root.lang || "en";
  const format = (n) => `${n.toLocaleString(lang)}${fig.dataset.suffix ?? ""}`;
  let [low, high] = [0, 0];
  for (const row of rows) {
    const values = stacked
      ? [
          row.values.reduce((n, v) => n + Math.max(0, v), 0),
          row.values.reduce((n, v) => n + Math.min(0, v), 0),
        ]
      : row.values;
    high = Math.max(high, ...values);
    low = Math.min(low, ...values);
  }
  const ticks = axisTicks(low, high);
  const [first, last] = [ticks[0], ticks.at(-1)];
  const left = Math.max(format(Math.ceil(high * 1.25)).length * 7 + 10, 28);
  const [right, top, bottom] = [width - 6, 6, height - 30];
  const y = (v) => bottom - ((v - first) / (last - first || 1)) * (bottom - top);
  const band = (right - left) / (rows.length || 1);
  const step = (right - left) / (rows.length - 1 || 1);
  const xs = rows.map((_, i) =>
    kind === "bar" || rows.length === 1 ? left + band * (i + 0.5) : left + step * i,
  );
  const svg = draw("svg", {});
  box.querySelector("svg")?.remove();
  box.prepend(svg);
  for (const t of ticks) {
    draw("line", { class: "pd-chart-grid", x1: left, x2: right, y1: y(t), y2: y(t) }, svg);
    draw(
      "text",
      { x: left - 12, y: y(t), "text-anchor": "end", "dominant-baseline": "central" },
      svg,
    ).textContent = format(t);
  }
  const cursor =
    kind === "bar"
      ? draw("rect", { class: "pd-chart-band", y: top, height: bottom - top, width: band }, svg)
      : draw("line", { class: "pd-chart-cursor", y1: top, y2: bottom }, svg);
  cursor.setAttribute("visibility", "hidden");
  const drawing = { series, rows, band, left, xs, y, stacked, area: kind === "area", anew };
  if (kind === "bar") plotBars(fig, svg, drawing);
  else plotLines(fig, svg, drawing);
  draw("line", { class: "pd-chart-axis", x1: left, x2: right, y1: bottom, y2: bottom }, svg);
  // From the last one back, each name that has room.
  let edge = width + 18;
  for (let i = rows.length - 1; i >= 0; i--) {
    const text = draw(
      "text",
      { y: bottom + 18, "text-anchor": "middle", "dominant-baseline": "central" },
      svg,
    );
    text.textContent = rows[i].x;
    const half = text.getComputedTextLength() / 2;
    const x = Math.max(half, Math.min(xs[i], width - half));
    if (x + half > edge - 18) text.remove();
    else {
      text.setAttribute("x", x);
      edge = x - half;
    }
  }
  const dots =
    kind === "bar"
      ? []
      : series.map((s) =>
          draw(
            "circle",
            { class: "pd-chart-dot", r: 4.5, visibility: "hidden", style: `fill:${s.color}` },
            svg,
          ),
        );
  Object.assign(c, { left, band, xs, y, cursor, dots, at: null });
}
const slice = (from, to) => {
  const point = (r, a) => `${80 + r * Math.sin(a)},${80 - r * Math.cos(a)}`;
  const big = to - from > Math.PI ? 1 : 0;
  return `M${point(78, from)}A78,78 0 ${big} 1 ${point(78, to)}L${point(52, to)}A52,52 0 ${big} 0 ${point(52, from)}Z`;
};
function ring(fig, c, anew) {
  const { parts } = c.data;
  const sum = parts.reduce((n, p) => n + Math.max(0, p.value), 0) || 1;
  c.box.querySelector("svg")?.remove();
  const svg = draw("svg", { viewBox: "0 0 160 160" });
  c.box.append(svg);
  const paths = parts.map((p, i) =>
    draw("path", { class: "pd-chart-slice", "data-i": i, style: `fill:${p.color}` }, svg),
  );
  const sweep = (done) => {
    let at = 0;
    parts.forEach((p, i) => {
      // A whole circle can't be one arc.
      const to = at + Math.min((Math.max(0, p.value) / sum) * done * Math.PI * 2, Math.PI * 1.9999);
      paths[i].setAttribute("d", slice(at, to));
      at = to;
    });
  };
  const time = anew && !calm.matches ? 500 * Number(value(fig, "--motion") || 1) : 0;
  if (!time) return sweep(1);
  sweep(0);
  const start = performance.now();
  const go = (now) => {
    const t = Math.max(0, Math.min(1, (now - start) / time));
    sweep(t * t * (3 - 2 * t));
    if (t < 1 && svg.isConnected) requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
}
const chartSizes =
  "ResizeObserver" in window &&
  new ResizeObserver((all) => {
    for (const { target } of all) {
      const fig = target.closest(".pd-chart");
      const c = fig && charts.get(fig);
      if (c && target.clientWidth && target.clientWidth !== c.width) {
        plot(fig, c, !c.width);
        fig.dataset.drawn = "";
      }
    }
  });
function setChart(fig) {
  if (fig.dataset.kind === "rank") return;
  const data = readChart(fig);
  if (!data) return;
  const donut = fig.dataset.kind === "donut";
  const now = JSON.stringify([data, { ...fig.dataset, drawn: undefined }]);
  let c = charts.get(fig);
  const plotted = () => c.box.isConnected && c.box.querySelector(":scope > svg");
  if (c?.sign === now && plotted()) return;
  if (!c) charts.set(fig, (c = {}));
  Object.assign(c, { sign: now, data, tip: null });
  if (donut) {
    c.box = fig.querySelector(".pd-chart-ring");
    if (!c.box) return;
    ring(fig, c, true);
    return;
  }
  let box = fig.querySelector(":scope > .pd-chart-plot");
  if (!box) {
    box = make("div", "pd-chart-plot");
    box.ariaHidden = "true";
    fig.insertBefore(box, fig.querySelector(":scope > .pd-chart-data"));
    chartSizes?.observe(box);
  }
  c.box = box;
  fig.style.setProperty("--pd-height", fig.dataset.height || 240);
  let legend = fig.querySelector(":scope > .pd-chart-legend");
  if (data.series.length > 1 || "legend" in fig.dataset) {
    if (!legend) fig.prepend((legend = make("ul", "pd-chart-legend")));
    legend.replaceChildren(
      ...data.series.map((s) => {
        const li = make("li");
        li.append(key(s.color), s.label);
        return li;
      }),
    );
  } else legend?.remove();
  plot(fig, c, true);
  if (c.width) fig.dataset.drawn = "";
}
function untip(fig) {
  const c = charts.get(fig);
  if (!c) return;
  c.tip?.remove();
  c.tip = null;
  c.at = null;
  c.cursor?.setAttribute("visibility", "hidden");
  for (const d of c.dots ?? []) d.setAttribute("visibility", "hidden");
}
/** The box under the mouse. Its marks and its order are those of the chart. */
function showTip(fig, e) {
  const c = charts.get(fig);
  if (!c) return;
  const donut = fig.dataset.kind === "donut";
  const frame = fig.getBoundingClientRect();
  const area = c.box.getBoundingClientRect();
  let at;
  if (donut) {
    const path = up(e, ".pd-chart-slice");
    if (!path) return untip(fig);
    at = Number(path.dataset.i);
  } else {
    if (!c.data.rows.length) return;
    const x = e.clientX - area.left;
    at = c.xs.reduce((best, v, i) => (Math.abs(v - x) < Math.abs(c.xs[best] - x) ? i : best), 0);
  }
  if (!c.tip?.isConnected) {
    c.tip = make("div", "pd-chart-tip");
    c.tip.ariaHidden = "true";
    c.at = null;
    fig.append(c.tip);
  }
  if (c.at !== at) {
    c.at = at;
    const line = (color, label, text) => {
      const p = make("p");
      p.append(key(color), make("span", "", label), make("b", "", text));
      return p;
    };
    if (donut) {
      const part = c.data.parts[at];
      c.tip.replaceChildren(line(part.color, part.label, part.text));
    } else {
      const row = c.data.rows[at];
      c.tip.replaceChildren(
        make("p", "pd-chart-tip-title", row.x),
        ...c.data.series.map((s, i) => line(s.color, s.label, row.texts[i] ?? "")),
      );
      c.cursor.setAttribute("visibility", "visible");
      if (fig.dataset.kind === "bar") c.cursor.setAttribute("x", c.left + c.band * at);
      else for (const a of ["x1", "x2"]) c.cursor.setAttribute(a, c.xs[at]);
      c.dots.forEach((d, i) => {
        d.setAttribute("visibility", "visible");
        d.setAttribute("cx", c.xs[at]);
        d.setAttribute("cy", c.y(row.values[i] ?? 0));
      });
    }
  }
  const [w, h] = [c.tip.offsetWidth, c.tip.offsetHeight];
  let x = e.clientX - frame.left + 10;
  if (e.clientX + 10 + w > Math.min(area.right, root.clientWidth)) x -= w + 20;
  const y = Math.max(0, Math.min(e.clientY - frame.top + 10, area.bottom - frame.top - h));
  c.tip.style.translate = `${Math.max(-frame.left, x)}px ${y}px`;
}
for (const type of ["pointermove", "pointerdown"])
  on(type, (e) => {
    const area = up(e, ".pd-chart-plot, .pd-chart-ring");
    if (area) showTip(area.closest(".pd-chart"), e);
  });
on("pointerout", (e) => {
  const area = up(e, ".pd-chart-plot, .pd-chart-ring");
  // A finger that lifts leaves the numbers to be read until it goes somewhere else.
  if (area && e.pointerType === "mouse" && !area.contains(e.relatedTarget))
    untip(area.closest(".pd-chart"));
});
on("pointerdown", (e) => {
  for (const tip of document.querySelectorAll(".pd-chart-tip")) {
    const fig = tip.closest(".pd-chart");
    if (!fig.contains(e.target)) untip(fig);
  }
});
SET.push([".pd-chart", setChart]);

// ---- Heatmap: days as squares, as many weeks as there is room for, and a pager for the others
const heats = new WeakMap();
const DAY = 86_400_000;
const timeOf = (iso) => Date.parse(`${iso}T00:00:00Z`);
const dayOf = (t) => new Date(t).toISOString().slice(0, 10);
const dayAfter = (day, n) => dayOf(timeOf(day) + n * DAY);
/** Weeks that end with the one `end` is in, the oldest first. The days after `end` are null. */
function weeksTo(end, n, start) {
  const t = timeOf(end);
  const first = t - ((new Date(t).getUTCDay() - start + 7) % 7) * DAY;
  return Array.from({ length: n }, (_, w) =>
    Array.from({ length: 7 }, (_d, d) => {
      const at = first + ((w - n + 1) * 7 + d) * DAY;
      return at > t ? null : dayOf(at);
    }),
  );
}
function streaks(days, end) {
  let [best, run, before] = [0, 0, ""];
  for (const d of Object.keys(days)
    .filter((d) => days[d] > 0 && d <= end)
    .sort()) {
    run = before && dayAfter(before, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    before = d;
  }
  const now = before === end || (before && dayAfter(before, 1) === end) ? run : 0;
  return { now, best };
}
/** {"2026-03-04": 3}, or the numbers from the last day back: "2,0,5". */
function daysIn(text, end) {
  try {
    if (text.startsWith("{")) return JSON.parse(text);
  } catch {
    return {};
  }
  return Object.fromEntries(text.split(",").map((n, i) => [dayAfter(end, -i), Number(n) || 0]));
}
const lastDay = (week) => week.filter(Boolean).at(-1);
const levelOf = (h, n) => h.steps.filter((s) => n >= s).length;
const fillOf = (el, level) => {
  el.style.setProperty("--n", level);
  el.style.setProperty("--pd-scale", level ? 0.34 + level * 0.165 : 0);
};
const sayDay = (h, d) => {
  const n = h.days[d] ?? 0;
  return words.onDay(n, h.unit[n === 1 ? 0 : 1] ?? h.unit[0], h.long.format(timeOf(d)));
};
function readHeat(box) {
  const { end, days = "", weeks, steps, unit, weekStart, locale = "en-GB" } = box.dataset;
  const format = (o) => new Intl.DateTimeFormat(locale, { ...o, timeZone: "UTC" });
  const h = {
    end,
    weeks: Number(weeks) || 53,
    steps: (steps || "1,3,6,10").split(",").map(Number),
    unit: (unit || "entry|entries").split("|"),
    days: daysIn(days, end),
    long: format({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    month: format({ month: "short" }),
    week: format({ weekday: "short" }),
    span: format({ month: "short", year: "numeric" }),
    page: 0,
    day: end,
    over: null,
    fit: 0,
  };
  h.all = weeksTo(end, h.weeks, weekStart === undefined ? 1 : Number(weekStart));
  h.run = streaks(h.days, end);
  return h;
}
const square = (level) => {
  const el = make("span", "pd-heatmap-day");
  fillOf(el, level);
  return el;
};
const pager = (label, way, icon) => {
  const b = make("button", "pd-button");
  Object.assign(b, { type: "button", ariaLabel: label });
  Object.assign(b.dataset, { variant: "outline", size: "icon-sm", way, tip: label });
  const i = make("span", "pd-icon");
  i.dataset.icon = `chevron-${icon}`;
  i.ariaHidden = "true";
  b.append(i);
  return b;
};
/** The places for `fit` weeks. Turning a page keeps them, so a square grows or shrinks into the next one. */
function buildHeat(box, h) {
  const head = make("div", "pd-heatmap-head");
  head.append(make("p"), pager(words.earlier, "1", "left"), pager(words.later, "-1", "right"));
  const body = make("div", "pd-heatmap-body");
  const months = make("div", "pd-heatmap-months");
  months.ariaHidden = "true";
  const grid = make("div", "pd-heatmap-grid");
  grid.setAttribute("role", "grid");
  grid.setAttribute("aria-label", box.dataset.label ?? "");
  for (let row = 0; row < 7; row++) {
    const line = make("div");
    line.setAttribute("role", "row");
    const name = make("span");
    name.setAttribute("role", "rowheader");
    name.append(make("span", row % 2 ? "pd-sr-only" : ""));
    line.append(name);
    for (let col = 0; col < h.fit; col++) {
      const cell = make("span");
      cell.setAttribute("role", "gridcell");
      cell.style.setProperty("--pd-wait", col * 11 + row * 7);
      line.append(cell);
    }
    grid.append(line);
  }
  body.append(months, grid);
  const foot = make("div", "pd-heatmap-foot");
  const legend = make("p", "pd-heatmap-legend");
  legend.ariaHidden = "true";
  legend.append(
    make("span", "", words.less),
    ...[0, 1, 2, 3, 4].map(square),
    make("span", "", words.more),
  );
  foot.append(make("p", "pd-heatmap-line"), legend);
  box.replaceChildren(head, body, foot);
}
const shownWeeks = (h) => {
  // Page 0 is the newest. The oldest is as full as the others, even if some weeks stand on both.
  const start = Math.max(0, h.weeks - (h.page + 1) * h.fit);
  return h.all.slice(start, start + h.fit);
};
const write = (el, text) => el.textContent === text || (el.textContent = text);
function sayLine(box, h) {
  const shown = shownWeeks(h);
  const has = shown.some((w) => w.includes(h.day));
  const looked = h.over ?? (has && h.day !== h.end ? h.day : null);
  write(
    box.querySelector(".pd-heatmap-line"),
    looked ? sayDay(h, looked) : words.streak(h.run.now, h.run.best),
  );
}
function fillHeat(box, h) {
  const pagesOf = Math.ceil(h.weeks / h.fit);
  h.page = Math.max(0, Math.min(h.page, pagesOf - 1));
  const shown = shownWeeks(h);
  const first = shown[0][0];
  const final = lastDay(shown.at(-1)) ?? h.end;
  h.stop = shown.some((w) => w.includes(h.day)) ? h.day : final;
  write(
    box.querySelector(".pd-heatmap-head > p"),
    words.span(h.span.format(timeOf(first)), h.span.format(timeOf(final))),
  );
  for (const b of box.querySelectorAll(".pd-heatmap-head > .pd-button")) {
    hide(b, pagesOf < 2);
    const no = b.dataset.way === "1" ? h.page >= pagesOf - 1 : h.page === 0;
    put(b, "aria-disabled", String(no));
  }
  box.querySelector(".pd-heatmap-months").replaceChildren(
    ...shown.flatMap((w, i) => {
      const d = w[0];
      const before = shown[i - 1]?.[0];
      if (!d || i > shown.length - 2) return [];
      if (before ? before.slice(0, 7) === d.slice(0, 7) : d.slice(8) > "14") return [];
      const name = make("span", "", h.month.format(timeOf(d)));
      name.style.left = `${i * 17}px`;
      return [name];
    }),
  );
  box.querySelectorAll('.pd-heatmap-grid > [role="row"]').forEach((line, row) => {
    const [name, ...cells] = line.children;
    write(name.firstChild, h.week.format(timeOf(dayAfter(first, row))));
    cells.forEach((cell, col) => {
      const d = shown[col]?.[row];
      cell.classList.toggle("pd-heatmap-day", Boolean(d));
      if (!d) {
        delete cell.dataset.day;
        cell.removeAttribute("tabindex");
        put(cell, "aria-label", words.notYet);
        return;
      }
      cell.dataset.day = d;
      put(cell, "tabindex", d === h.stop ? "0" : "-1");
      put(cell, "aria-label", sayDay(h, d));
      fillOf(cell, levelOf(h, h.days[d] ?? 0));
    });
  });
  sayLine(box, h);
}
/** The names of days take 34 px, and a week 17. */
const fitOf = (box, h) =>
  Math.max(4, Math.min(h.weeks, Math.floor(((box.clientWidth || 960) - 34) / 17)));
function layHeat(box, h) {
  const fit = fitOf(box, h);
  if (fit === h.fit && box.querySelector(".pd-heatmap-grid")) return;
  h.fit = fit;
  buildHeat(box, h);
  fillHeat(box, h);
}
const heatSizes =
  "ResizeObserver" in window &&
  new ResizeObserver((all) => {
    for (const { target } of all) {
      const h = heats.get(target);
      if (h && target.clientWidth) layHeat(target, h);
    }
  });
const heatSeen =
  "IntersectionObserver" in window &&
  new IntersectionObserver(
    (all) => {
      for (const x of all) {
        if (!x.isIntersecting) continue;
        x.target.setAttribute("data-seen", "");
        heatSeen.unobserve(x.target);
      }
    },
    { threshold: 0.3 },
  );
function setHeat(box) {
  const { end, days, weeks } = box.dataset;
  if (!end || Number.isNaN(timeOf(end))) return;
  const sign = `${end}/${weeks}/${days}`;
  let h = heats.get(box);
  if (h?.sign === sign && box.querySelector(".pd-heatmap-grid")) return;
  if (!h) {
    heatSizes?.observe(box);
    if (heatSeen) heatSeen.observe(box);
    else box.setAttribute("data-seen", "");
  }
  h = { ...readHeat(box), sign };
  heats.set(box, h);
  layHeat(box, h);
}
function goDay(box, h, to) {
  const oldest = h.all[0][0];
  const next = to < oldest ? oldest : to > h.end ? h.end : to;
  const week = h.all.findIndex((w) => w.includes(next));
  h.day = next;
  h.page = Math.floor((h.weeks - 1 - week) / h.fit);
  fillHeat(box, h);
  box.querySelector(`[data-day="${next}"]`)?.focus();
}
const pickDay = (box, h, day) => tell(box, "pd:pick", { day, count: h.days[day] ?? 0 });
on("click", (e) => {
  const box = up(e, ".pd-heatmap");
  const h = heats.get(box);
  if (!h) return;
  const b = up(e, ".pd-heatmap-head > .pd-button");
  if (b) {
    if (off(b)) return;
    h.page += Number(b.dataset.way);
    return fillHeat(box, h);
  }
  const day = up(e, ".pd-heatmap-grid [data-day]")?.dataset.day;
  if (!day) return;
  goDay(box, h, day);
  pickDay(box, h, day);
});
on("keydown", (e) => {
  const cell = up(e, ".pd-heatmap-grid [data-day]");
  const box = cell?.closest(".pd-heatmap");
  const h = heats.get(box);
  if (!h) return;
  const at = cell.dataset.day;
  const shown = shownWeeks(h);
  const week = shown.find((w) => w.includes(at));
  const to = {
    ArrowLeft: dayAfter(at, -7),
    ArrowRight: dayAfter(at, 7),
    ArrowUp: dayAfter(at, -1),
    ArrowDown: dayAfter(at, 1),
    PageUp: dayAfter(at, -7 * h.fit),
    PageDown: dayAfter(at, 7 * h.fit),
    Home: shown[0][week?.indexOf(at) ?? 0] ?? shown[0][0],
    End: lastDay(shown.at(-1)) ?? h.end,
  }[e.key];
  if (to) goDay(box, h, to);
  else if (e.key === "Enter" || e.key === " ") pickDay(box, h, at);
  else return;
  e.preventDefault();
});
const hoverDay = (e) => {
  const box = up(e, ".pd-heatmap-body")?.closest(".pd-heatmap");
  const h = heats.get(box);
  if (!h) return;
  const to = e.type === "pointerover" ? e.target : e.relatedTarget;
  const day = to?.closest?.("[data-day]")?.dataset.day ?? null;
  if (e.type === "pointerout" && to && box.querySelector(".pd-heatmap-body").contains(to)) return;
  if (h.over === day) return;
  h.over = day;
  sayLine(box, h);
};
on("pointerover", hoverDay);
on("pointerout", hoverDay);
SET.push([".pd-heatmap", setHeat]);
WATCH.push("data-days", "data-end");
