// scenes.js: drawn tick, dock, drawer stack, shutter dialog, story player, drag to bin, flip book and pack opening. List rows
// and glyphs are CSS only.
// @lib paper page-turn
const SAID = {
  storyBack: "Page before",
  storyNext: "Next page",
  storyEnd: "Close the stories",
  storyPlay: "Go on",
  storyPause: "Pause",
  storyClose: "Close",
  storyOf: ", {0} of {1}",
  binThrow: "Throw {0} away",
  binSort: "{0} to sort",
  binIn: "{0} is in the bin. {1} left.",
  binBack: "Take it back",
  binEmpty: "Nothing left",
  bookBack: "Page back",
  bookOn: "Page on",
  bookHint: "{0}, {1}. Arrow keys turn the pages.",
  bookPage: "Page {0} of {1}",
  bookAnd: "{0} and {1}",
  bookFront: "Front cover",
  bookEnd: "Back cover",
  bookPart: "Part of the book",
  bookCover: "Cover",
  packOpen: "Open {0}",
  packPacks: "Open packs",
  packPack: "Pack",
  packSealed: "{0}, sealed",
  packCard: "Card {0} of {1}",
  packDown: ", face down",
  packFrom: "{0} cards from {1}",
  packTear: "Tear it open",
  packNext: "Next card",
  packSee: "See them all",
  packTurn: "Turn it over",
  packMore: "Next pack, {0} left",
  packDone: "Done",
  packSkip: "Skip to all",
  packHint: "Pull along the upper edge, from either side",
  packNoun: "cards",
};
for (const [k, v] of Object.entries(SAID)) words[k] ??= v;
const w = (key, ...args) => String(words[key]).replace(/\{(\d)\}/g, (_, i) => args[i] ?? "");
const pic = (name) => {
  const i = make("span", "pd-icon");
  i.dataset.icon = name;
  i.setAttribute("aria-hidden", "true");
  return i;
};
const key = (variant, size, inside, label) => {
  const b = make("button", "pd-button");
  b.type = "button";
  if (variant) b.dataset.variant = variant;
  if (size) b.dataset.size = size;
  if (label) b.setAttribute("aria-label", label);
  b.append(...[inside].flat());
  return b;
};
const num = (el, name, or) => {
  const n = Number.parseFloat(value(el, name));
  return Number.isNaN(n) ? or : n;
};
const box = (css, cls = "", tag = "div") => {
  const e = make(tag, cls);
  e.style.cssText = css;
  return e;
};
const hide = (e) => (e.setAttribute("aria-hidden", "true"), e);
const FIELDS = "a,button,input,select,textarea,[role=button]";

// ---- Drawn tick: a button with data-tick="id" draws it and takes it away
part("[data-tick]", (b) => {
  b.addEventListener("click", () => {
    const tick = byId(b.dataset.tick);
    if (!tick) return;
    const drawn = tick.toggleAttribute("data-on");
    if (b.dataset.on && b.dataset.off) say(b, drawn ? b.dataset.on : b.dataset.off);
    tell(tick, "pd:change", { on: drawn });
  });
});

// ---- Dock
/** How large each of `n` icons is when the hand is at `x`, counted in icons from the left edge of the first one. */
const grow = (n, x, most, reach = 2.2) =>
  Array.from({ length: n }, (_, i) => {
    const far = Math.abs(x - (i + 0.5)) / reach;
    return far >= 1 ? 1 : 1 + (most - 1) * ((Math.cos(far * Math.PI) + 1) / 2);
  });
/** How far each icon moves aside for the others, in icons. The point under the hand stays where it is. */
const aside = (sizes, x) => {
  const places = [];
  let run = 0;
  for (const s of sizes) {
    places.push(run + s / 2);
    run += s;
  }
  const i = clamp(Math.floor(x), 0, sizes.length - 1);
  const at = clamp(x - i, 0, 1);
  const shift = x - (places[i] + (at - 0.5) * sizes[i]);
  return places.map((p, n) => p + shift - (n + 0.5));
};
const FOLLOW = { stiffness: 420, damping: 32 };
const SINK = { stiffness: 260, damping: 26 };
part(".pd-dock", (nav) => {
  const list = nav.querySelector(":scope > ul");
  if (!list) return;
  const ends = {};
  for (const end of ["left", "middle", "right", "flat"]) {
    const s = hide(make("span", "pd-dock-bar"));
    s.dataset.end = end;
    nav.insertBefore(s, list);
    ends[end] = s;
  }
  nav.dataset.ready = "";
  const items = () => [...list.querySelectorAll(".pd-dock-item")];
  const count = () => list.children.length;
  const PAD = 8;
  const CAP = 18;
  const m = new Springs({ at: count() / 2, up: 0 }, FOLLOW, ({ at, up: high }) => {
    const most = Number(nav.dataset.most) || 1.55;
    const step = num(nav, "--size", 46) + PAD;
    const wide = count() * step;
    const grown = grow(count(), at, most).map((s) => 1 + (s - 1) * high);
    const moved = aside(grown, at).map((v) => v * high);
    [...list.children].forEach((li, i) => {
      li.firstElementChild.style.transform = `translate3d(${(moved[i] * step).toFixed(2)}px,0,0) scale(${grown[i].toFixed(4)})`;
    });
    const last = grown.length - 1;
    const from = (moved[0] - (grown[0] - 1) / 2) * step;
    const to = (moved[last] + (grown[last] - 1) / 2) * step;
    ends.left.style.transform = `translate3d(${from.toFixed(2)}px,0,0)`;
    ends.right.style.transform = `translate3d(${to.toFixed(2)}px,0,0)`;
    ends.middle.style.transform = `translate3d(${from.toFixed(2)}px,0,0) scaleX(${(1 + (to - from) / (wide + 2 * PAD - 2 * CAP)).toFixed(5)})`;
  });
  nav.style.setProperty("--most", nav.dataset.most || "1.55");
  const point = (x) => {
    if (x === null) return m.to({ up: 0 }, { set: SINK });
    if (calm() || matchMedia("(pointer: coarse)").matches) return;
    // The first touch is where the hand is, and only the height has to come.
    if (m.at.up < 0.02) m.at.at = x;
    m.to({ at: x, up: 1 }, { set: FOLLOW });
  };
  nav.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = list.getBoundingClientRect();
    point(clamp((e.clientX - r.left) / (r.width / count()), 0, count()));
  });
  nav.addEventListener("pointerleave", () => point(null));
  nav.addEventListener("focusout", (e) => nav.contains(e.relatedTarget) || point(null));
  nav.addEventListener("focusin", (e) => {
    const i = items().indexOf(e.target);
    if (i >= 0 && e.target.matches(":focus-visible")) point(i + 0.5);
  });
  list.addEventListener("keydown", (e) => {
    const all = items();
    const i = all.indexOf(document.activeElement);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined || i < 0) return;
    e.preventDefault();
    all[(to + all.length) % all.length].focus();
  });
  list.addEventListener("click", (e) => {
    const item = up(e, "button.pd-dock-item");
    if (!item) return;
    for (const other of items()) other.removeAttribute("aria-current");
    item.setAttribute("aria-current", "page");
    tell(nav, "pd:change", { id: item.closest("li").dataset.id ?? item.textContent.trim() });
  });
});

// ---- Drawer stack
const RUN = { stiffness: 250, damping: 26 };
const HELD = { stiffness: 1500, damping: 72 };
part(".pd-drawers", (cabinet) => {
  const ones = [...cabinet.querySelectorAll(".pd-drawer-one")];
  if (!ones.length) return;
  const room = () => num(cabinet, "--room", 168);
  cabinet.dataset.ready = "";
  cabinet.style.setProperty("--count", ones.length);
  let open = ones.findIndex((o) => o.hasAttribute("data-open"));
  const all = ones.map((one, i) => {
    one.style.setProperty("--at", i);
    const front = one.querySelector(".pd-drawer-front");
    const run = one.querySelector(".pd-drawer-run");
    const tray = one.querySelector(".pd-drawer-tray");
    const place = new Spring(open >= 0 && i > open ? room() : 0, RUN, (y) => {
      one.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
    });
    const out = new Spring(i === open ? 1 : 0, RUN, (x) => {
      tray.style.transform = `translate3d(0,${((Math.min(1.02, x) - 1) * room()).toFixed(2)}px,0)`;
      tray.style.visibility = x < 0.01 ? "hidden" : "visible";
    });
    return { one, front, run, place, out };
  });
  const show = () => {
    all.forEach(({ front, run, place, out }, i) => {
      place.to(open >= 0 && i > open ? room() : 0, { set: RUN });
      out.to(i === open ? 1 : 0, { set: RUN });
      run.inert = i !== open;
      front.setAttribute("aria-expanded", i === open);
    });
  };
  const turn = (i, to) => {
    const was = i === open;
    if (to !== was) feel(to ? "slide" : "stop", { at: to ? 0.6 : 0.4 });
    all[i].out.to(to ? 1 : 0, { set: RUN });
    if (to === was) return;
    open = to ? i : -1;
    ones.forEach((o, n) => o.toggleAttribute("data-open", n === open));
    show();
    tell(cabinet, "pd:change", { id: open < 0 ? null : (ones[open].dataset.id ?? null) });
  };
  all.forEach(({ front, out, place }, i) => {
    let from = 0;
    drag(front, {
      start: () => {
        from = out.at;
      },
      // While a hand pulls, the tray comes with it. The ones below make room once it is let go.
      move: ({ dy, moved }) => moved && out.to(clamp(from + dy / room(), 0, 1), { set: HELD }),
      end: ({ moved, vy }) =>
        moved && turn(i, out.target + vy / room() / 6 > (i === open ? 0.75 : 0.25)),
    });
    front.addEventListener("click", () => turn(i, i !== open));
    place.paint(place.at, 0);
    out.paint(out.at, 0);
  });
  show();
});

// ---- Shutter dialog: the CSS does the door. A browser without closedby needs the press beside it.
if (!("closedBy" in HTMLDialogElement.prototype)) {
  let began = false;
  const beside = (e) => {
    if (!e.target.matches?.('dialog.pd-shutter[closedby="any"]')) return false;
    const r = e.target.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  on("pointerdown", (e) => (began = beside(e)));
  on("click", (e) => began && beside(e) && e.target.close());
}

// ---- Story player
const HAND = { stiffness: 900, damping: 60 };
const HOME = { stiffness: 260, damping: 28 };
/** A press of this many milliseconds holds the page, a shorter one goes on. */
const HOLD = 220;
part("dialog.pd-stories", (dialog) => {
  const stories = [...dialog.querySelectorAll(":scope > .pd-story")];
  if (!stories.length) return;
  dialog.querySelector(":scope > [data-close]")?.remove();
  const last = stories.length - 1;
  let at = 0;
  let paused = false;
  let held = false;
  let clock = null;

  const side = (label, name, run) => {
    const b = key("ghost", "icon", pic(name), label);
    b.classList.add("pd-stories-side");
    b.addEventListener("click", run);
    return b;
  };
  const prev = side(w("storyBack"), "chevron-left", () => go(-1));
  const next = side(w("storyNext"), "chevron-right", () => go(1));
  const column = make("div", "pd-stories-column");
  const head = make("div", "pd-stories-head");
  const bars = hide(make("div", "pd-stories-bars"));
  const row = make("div", "pd-stories-bar");
  const title = make("p");
  title.setAttribute("aria-live", "polite");
  const named = make("b");
  const of = make("span", "pd-sr-only");
  title.append(named, of);
  const pause = key("ghost", "icon", pic("player-pause"), w("storyPause"));
  const shut = key("ghost", "icon", pic("x"), w("storyClose"));
  row.append(title, pause, shut);
  head.append(bars, row);
  const pages = make("div", "pd-stories-pages");
  pages.append(...stories);
  const said = make("div", "pd-stories-said pd-sr-only");
  const saidBack = make("button", "", w("storyBack"));
  const saidNext = make("button");
  saidBack.type = saidNext.type = "button";
  said.append(saidBack, saidNext);
  column.append(head, pages, said);
  dialog.append(prev, column, next);
  dialog.dataset.ready = "";
  dialog.tabIndex = -1;

  for (const s of stories) bars.append(make("span"));
  const wait = () => (paused || held ? clock?.pause() : clock?.play());
  const time = (fill) => {
    clock?.cancel();
    clock = null;
    const quiet = calm();
    pause.hidden = quiet;
    if (quiet || !dialog.open || !fill.animate) return;
    const a = fill.animate([{ transform: "scaleX(0)" }, { transform: "none" }], {
      duration: (Number(stories[at].dataset.seconds) || 5) * 1000,
      fill: "both",
    });
    a.onfinish = () => clock === a && go(1);
    clock = a;
    wait();
  };
  const render = () => {
    [...bars.children].forEach((bar, i) => {
      const fill = i <= at ? make("span") : null;
      bar.replaceChildren(...(fill ? [fill] : []));
      if (i === at) time(fill);
    });
    say(named, stories[at].dataset.title ?? "");
    say(of, w("storyOf", at + 1, stories.length));
    stories.forEach((s, i) => {
      const far = Math.abs(i - at) > 1 ? "far" : i < at ? "before" : i > at ? "after" : "";
      if (far) s.dataset.side = far;
      else delete s.dataset.side;
      s.inert = i !== at;
      s.setAttribute("aria-hidden", i !== at);
      s.style.zIndex = i;
    });
    prev.disabled = saidBack.disabled = !at;
    const label = at < last ? w("storyNext") : w("storyEnd");
    next.setAttribute("aria-label", label);
    say(saidNext, label);
  };
  const paint = () => {
    pause.replaceChildren(pic(paused ? "player-play" : "player-pause"));
    pause.setAttribute("aria-label", paused ? w("storyPlay") : w("storyPause"));
    wait();
  };
  const go = (dir) => {
    if (dir > 0 && at >= last) {
      tell(dialog, "pd:moment", { moment: "end" });
      tell(dialog, "pd:end");
      return dialog.close();
    }
    tell(dialog, "pd:moment", { moment: dir > 0 ? "next" : "back" });
    // At the first page it begins again.
    if (at + dir < 0) {
      if (clock) clock.currentTime = 0;
      return;
    }
    at += dir;
    render();
    tell(dialog, "pd:change", { index: at });
  };
  const toggle = () => {
    paused = !paused;
    paint();
    tell(dialog, "pd:moment", { moment: paused ? "pause" : "play" });
  };
  const hold = (yes) => {
    held = yes;
    wait();
  };
  pause.addEventListener("click", toggle);
  shut.addEventListener("click", () => dialog.close());
  saidBack.addEventListener("click", () => go(-1));
  saidNext.addEventListener("click", () => go(1));
  dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === " " && !e.target.closest("button,a,input,textarea")) toggle();
    else return;
    e.preventDefault();
  });
  const m = new Springs({ y: 0 }, HOME, ({ y }) => {
    column.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale(${(1 - Math.min(0.12, Math.abs(y) / 2600)).toFixed(4)})`;
  });
  let pressed = 0;
  drag(pages, {
    start: (_, e) => {
      // What is on the page can be used.
      if (e.target.closest(FIELDS)) return false;
      pressed = performance.now();
      hold(true);
    },
    move: (d) => {
      if (calm() || !d.moved || Math.abs(d.dx) > Math.abs(d.dy)) return;
      m.to({ y: d.dy > 0 ? d.dy : d.dy * 0.15 }, { set: HAND });
    },
    end: (d) => {
      hold(false);
      const sideways = Math.abs(d.dx) > Math.abs(d.dy);
      if (d.moved && !sideways && d.dy + d.vy * 0.15 > 130) return dialog.close();
      m.to({ y: 0 }, { set: HOME });
      if (d.moved) return sideways && Math.abs(d.dx) > 40 ? go(d.dx < 0 ? 1 : -1) : undefined;
      if (performance.now() - pressed > HOLD) return;
      go(d.x < -(column.offsetWidth || 1) / 6 ? -1 : 1);
    },
  });
  // A tab that is not looked at does not go on.
  on("visibilitychange", () => dialog.open && hold(document.hidden));
  const opened = () => {
    if (!dialog.open) {
      clock?.cancel();
      clock = null;
      return;
    }
    at = clamp(Number(dialog.dataset.start) || 0, 0, last);
    paused = held = false;
    m.to({ y: 0 }, { now: true });
    paint();
    render();
    dialog.focus({ preventScroll: true });
  };
  new MutationObserver(opened).observe(dialog, { attributeFilter: ["open"] });
  if (dialog.open) opened();
  else render();
});

// ---- Drag to bin
const GAP = 14;
const AIR = 84;
const LIE = { stiffness: 260, damping: 25 };
const HOLDS = { stiffness: 900, damping: 56 };
const LID = { stiffness: 230, damping: 24 };
const lidAt = (far) => clamp(1 - (far - 90) / 130, 0, 1);
/** Where each of `n` things lies when `wide` pixels are there: in rows, each row in the middle. */
const rowsOf = (n, wide, [iw, ih]) => {
  const cols = Math.max(1, Math.floor((wide + GAP) / (iw + GAP)));
  return {
    rows: Math.ceil(n / cols),
    places: Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      const here = Math.min(cols, n - row * cols);
      return {
        x: (wide - (here * (iw + GAP) - GAP)) / 2 + (i - row * cols) * (iw + GAP),
        y: row * (ih + GAP),
      };
    }),
  };
};
const BEHIND = `<svg viewBox="0 0 124 152"><ellipse cx="62" cy="42" rx="46" ry="9" fill="#17131c"/></svg>`;
const MIX = (n) => `color-mix(in oklab,currentColor ${n}%,var(--background))`;
const FRONT_OF_BIN = `<svg viewBox="0 0 124 152"><g style="fill:${MIX(62)}"><path d="M16 42A46 9 0 0 0 108 42L101 142Q100 150 92 150H32Q24 150 23 142Z"/></g><g style="stroke:${MIX(82)}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M40 72 43 134M62 74V136M84 72 81 134"/><path d="M17 47A46 9 0 0 0 107 47" stroke-width="5"/></g><g class="pd-bin-lid"><path d="M50 25V21Q50 16 55 16H69Q74 16 74 21V25" fill="none" style="stroke:${MIX(82)}" stroke-width="5"/><path d="M11 40Q14 25 62 24 110 25 113 40 113 45 108 46.500 62 57.500 16 46.500 11 45 11 40Z" style="fill:${MIX(82)}"/></g></svg>`;

part(".pd-bin", (root) => {
  const list = root.querySelector(".pd-bin-things");
  if (!list) return;
  const stage = make("div", "pd-bin-stage");
  const empty = make("p", "pd-bin-empty", root.dataset.empty ?? w("binEmpty"));
  const behind = hide(box("", "pd-bin-behind"));
  behind.innerHTML = BEHIND;
  const front = hide(box("", "pd-bin-front"));
  front.innerHTML = FRONT_OF_BIN;
  const lid = front.querySelector(".pd-bin-lid");
  const foot = make("div", "pd-bin-foot");
  const status = make("p");
  status.setAttribute("aria-live", "polite");
  const again = key("outline", "sm", [pic("arrow-back-up"), w("binBack")]);
  foot.append(status);
  list.before(stage);
  stage.append(empty, behind, list, front);
  stage.after(foot);

  const cell = () => [num(root, "--w", 92), num(root, "--h", 92)];
  const things = new Map();
  let gone = [];
  let wanted = null;
  const moment = (name) => tell(root, "pd:moment", { moment: name });
  const bin = new Springs({ open: 0, press: 0 }, LID, ({ open, press }) => {
    lid.style.transform = `rotate(${(open * 104).toFixed(2)}deg)`;
    const t = `scale(${(1 + press * 0.05).toFixed(4)},${(1 - press * 0.07).toFixed(4)})`;
    front.style.transform = behind.style.transform = t;
  });
  const near = (open) => {
    if (open > 0.5 && bin.goal.open <= 0.5) moment("open");
    if (open <= 0.5 && bin.goal.open > 0.5) moment("shut");
    bin.to({ open, press: 0 });
  };
  const items = () => [...list.children];
  const id = (li) => li.dataset.id ?? String(items().indexOf(li));
  const status_ = () => {
    const name = gone.at(-1) === undefined ? undefined : things.get(gone.at(-1))?.name;
    const left = items().length - gone.length;
    say(status, name === undefined ? w("binSort", left) : w("binIn", name, left));
    if (gone.length && !again.isConnected) foot.append(again);
    if (!gone.length) again.remove();
  };
  const drop = (thing) => {
    if (gone.includes(thing.id)) return;
    // The keyboard goes on with the one that comes after it, or with the button that takes it back.
    if (root.contains(document.activeElement)) {
      const left = items().filter((li) => !gone.includes(id(li)));
      const i = left.indexOf(thing.el);
      const after = left[i + 1] ?? left[i - 1];
      wanted = after ? id(after) : "";
    }
    gone = [...gone, thing.id];
    render();
  };
  const back = () => {
    const last = gone.at(-1);
    if (last === undefined) return;
    if (gone.length === 1) wanted = last;
    gone = gone.slice(0, -1);
    render();
    tell(root, "pd:restore", { id: last });
  };
  again.addEventListener("click", back);
  root.addEventListener("keydown", (e) => {
    if (e.key !== "z" || !(e.ctrlKey || e.metaKey) || !gone.length) return;
    e.preventDefault();
    back();
  });
  root.addEventListener("dragstart", (e) => e.preventDefault());

  function make_(li) {
    const thing = {
      el: li,
      id: id(li),
      name: li.dataset.name ?? "",
      way: "lies",
      key: "",
      stood: null,
    };
    const button = key("", "", pic("x"), w("binThrow", thing.name));
    button.className = "pd-bin-throw";
    button.dataset.throw = thing.id;
    button.addEventListener("pointerdown", (e) => e.stopPropagation());
    button.addEventListener("click", () => drop(thing));
    li.append(button);
    li.addEventListener("keydown", (e) => {
      if (e.key !== "Delete" && e.key !== "Backspace") return;
      e.preventDefault();
      drop(thing);
    });
    const layer = (z) => {
      li.style.zIndex = String(z);
      // Its button is out of the way while it is in the air.
      li.toggleAttribute("data-air", z !== 5);
    };
    thing.layer = layer;
    thing.spring = (at) =>
      new Springs({ ...at, scale: 1, turn: 0, there: 1 }, LIE, (s) => {
        li.style.transform = `translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotate(${s.turn.toFixed(2)}deg) scale(${s.scale.toFixed(4)})`;
        li.style.opacity = s.there.toFixed(3);
        const m = thing.m;
        if (!m) return;
        const { over, inside, at: lies, small } = thing;
        if (thing.way === "over" && Math.hypot(s.x - over.x, s.y - over.y) < 9) {
          thing.way = "fall";
          layer(6);
          m.to(
            { x: inside.x, y: inside.y, turn: 24, scale: small },
            { set: { stiffness: 130, damping: 19 }, kick: { turn: 90 } },
          );
        } else if (thing.way === "fall" && s.y > inside.y - 7) {
          thing.way = "in";
          m.to({ there: 0 }, { now: true });
          landed(thing);
        } else if (thing.way === "rise" && s.y < over.y + 6) {
          thing.way = "lies";
          layer(7);
          near(0);
          m.to({ ...lies, scale: 1, turn: 0 }, { set: LIE, rest: () => layer(5) });
        }
      });
    let from = { x: 0, y: 0 };
    drag(li, {
      disabled: () => gone.includes(thing.id),
      start: () => {
        // One that is still on its way out of the bin is left alone.
        if (thing.way !== "lies") return false;
        from = { x: thing.m.at.x, y: thing.m.at.y };
      },
      move: (d) => {
        if (!d.moved) return;
        if (thing.way === "lies") {
          thing.way = "held";
          layer(9);
          moment("lift");
        }
        const [cw, ch] = cell();
        const x = from.x + d.dx;
        const y = from.y + d.dy;
        thing.m.to(
          { x, y, scale: 1.05, turn: calm() ? 0 : clamp(d.vx * 0.012, -14, 14) },
          { set: HOLDS },
        );
        near(lidAt(Math.hypot(x + cw / 2 - thing.rim.x, y + ch / 2 - thing.rim.y)));
      },
      end: (d) => {
        if (thing.way !== "held") return;
        thing.way = "lies";
        const [cw, ch] = cell();
        // Thrown at the bin counts as well: where it would be a moment later.
        const x = thing.m.at.x + cw / 2 + d.vx * 0.12 - thing.rim.x;
        const y = thing.m.at.y + ch / 2 + d.vy * 0.12 - thing.rim.y;
        if (Math.abs(x) < 95 && y > -110) return drop(thing);
        near(0);
        thing.m.to({ ...thing.at, scale: 1, turn: 0 }, { set: LIE, rest: () => layer(5) });
      },
    });
    layer(5);
    return thing;
  }
  function landed(thing) {
    moment("in");
    near(0);
    bin.to({}, { kick: { press: 14 } });
    tell(root, "pd:remove", { id: thing.id });
  }
  function update(thing, out, at, rim, [cw, ch]) {
    const was = `${out}|${at.x}|${at.y}|${rim.x}|${rim.y}`;
    if (thing.key === was) return;
    thing.key = was;
    // It is small enough for the rim, and is seen to pass it.
    const small = Math.min(0.62, 74 / Math.hypot(cw, ch) + 0.12);
    const over = { x: rim.x - cw / 2, y: rim.y - ch / 2 - (ch * small) / 2 - 16 };
    const inside = { x: over.x, y: rim.y - ch / 2 + (ch * small) / 2 + 24 };
    Object.assign(thing, { over, inside, at, small, rim });
    thing.m ??= thing.spring(at);
    const m = thing.m;
    m.draw();
    const first = thing.stood === null;
    const fresh = thing.stood !== rim.x;
    thing.stood = rim.x;
    const away = !["lies", "held", "rise"].includes(thing.way);
    if (out) {
      if (away && !fresh) return;
      if (fresh || calm()) {
        thing.way = "in";
        m.to({ ...inside, there: 0, scale: small }, { now: true });
        if (!first && !away) landed(thing);
        return;
      }
      thing.way = "over";
      thing.layer(9);
      near(1);
      return m.to(
        { ...over, scale: small, turn: 0, there: 1 },
        { set: { stiffness: 190, damping: 22 } },
      );
    }
    if (away) {
      moment("out");
      if (calm()) {
        thing.way = "lies";
        return m.to({ ...at, scale: 1, turn: 0, there: 1 }, { now: true });
      }
      // Still above the rim it just turns round.
      const above = thing.way === "over";
      thing.way = "rise";
      if (m.at.there < 1) m.at.there = m.goal.there = 1;
      near(1);
      if (!above) thing.layer(6);
      return m.to({ x: over.x, y: over.y - 8, turn: -8 }, { set: { stiffness: 170, damping: 21 } });
    }
    if (thing.way === "lies") m.to({ ...at, scale: 1, turn: 0 }, { set: LIE, now: fresh });
  }
  const render = () => {
    const all = items();
    const [cw, ch] = cell();
    const left = all.filter((li) => !gone.includes(id(li)));
    const wide = root.clientWidth || 640;
    const { places } = rowsOf(left.length, wide, [cw, ch]);
    // The bin stays where it is when a row gets empty.
    const high = rowsOf(all.length, wide, [cw, ch]).rows * (ch + GAP) + AIR;
    const rim = { x: wide / 2, y: high + 42 };
    stage.style.height = `${high + 152}px`;
    behind.style.top = front.style.top = `${high}px`;
    empty.style.height = `${high - AIR}px`;
    empty.hidden = left.length > 0;
    empty.style.display = left.length ? "none" : "";
    for (const li of all) {
      let thing = things.get(id(li));
      if (!thing || thing.el !== li) things.set(id(li), (thing = make_(li)));
      const out = gone.includes(thing.id);
      li.inert = out;
      li.toggleAttribute("data-gone", out);
      if (out) li.setAttribute("aria-hidden", "true");
      else li.removeAttribute("aria-hidden");
      update(thing, out, places[left.indexOf(li)] ?? { x: rim.x - cw / 2, y: 0 }, rim, [cw, ch]);
    }
    status_();
    if (wanted !== null) {
      const to = wanted;
      wanted = null;
      (things.get(to)?.el.querySelector(".pd-bin-throw") ?? again).focus();
    }
  };
  render();
  new ResizeObserver(render).observe(root);
  new MutationObserver(render).observe(list, { childList: true });
});

// ---- Flip book
const BOARD = 7;
const SLOP = 6;
/** Where the page is wide enough for two of them. */
const TWO = 560;
/** The sides of the paper in the order one reads them, and which of them each view shows. */
const bookPlan = (count, covers, two) => {
  const pages = (list) => {
    for (let i = 0; i < count; i++) list.push({ kind: "page", number: i + 1 });
    return list;
  };
  if (!two) {
    const sides = pages(covers ? [{ kind: "cover", front: true }] : []);
    if (covers) sides.push({ kind: "cover" });
    return { sides, first: 0, last: Math.max(0, sides.length - 1), at: (v) => [null, v] };
  }
  // Two and two: right sides are even, left sides are odd. A book without covers begins with a left page.
  const sides = pages(
    covers
      ? [
          { kind: "cover", front: true },
          { kind: "inside", front: true },
        ]
      : [{ kind: "blank" }],
  );
  if (count % 2) sides.push({ kind: "blank" });
  if (covers) sides.push({ kind: "inside" }, { kind: "cover" });
  const views = Math.floor(sides.length / 2);
  return {
    sides,
    first: covers ? 0 : 1,
    last: covers ? views : Math.max(1, views),
    at: (v) => [
      v > 0 && v * 2 - 1 < sides.length ? v * 2 - 1 : null,
      v * 2 < sides.length ? v * 2 : null,
    ],
  };
};
/** Views a hand would pass on the way: the next one, the one before the goal, the goal. */
const wayTo = (from, to) => {
  const dir = Math.sign(to - from);
  return [...new Set([from + dir, to - dir, to])].filter(
    (v) => (v - from) * dir > 0 && (to - v) * dir >= 0,
  );
};

part(".pd-book", (root) => {
  const sheets = [...root.querySelectorAll(":scope > .pd-book-page")];
  const coverFront = root.querySelector(":scope > .pd-book-cover:not([data-back])");
  const coverBack = root.querySelector(":scope > .pd-book-cover[data-back]");
  if (!sheets.length) return;
  const count = sheets.length;
  const covers = !!coverFront;
  const ratio = Number(root.dataset.ratio) || 0.74;
  const maxPage = Number(root.dataset.max) || 400;
  const mode = root.dataset.view || "auto";
  const label = root.getAttribute("aria-label") ?? "";
  const sections = [];
  sheets.forEach((s, i) => {
    const name = s.dataset.section;
    if (name && !sections.some((x) => x.label === name))
      sections.push({ label: name, page: i + 1, color: s.dataset.color });
  });
  const home = make("div");
  home.hidden = true;
  home.append(...[coverFront, ...sheets, coverBack].filter(Boolean));

  const stand = make("div", "pd-book-stand");
  stand.tabIndex = 0;
  stand.setAttribute("role", "group");
  const grip = hide(make("span", "pd-book-grip"));
  const paper = make("div", "pd-book-paper");
  stand.append(grip, paper);
  const foot = make("div", "pd-book-foot");
  const back = key("outline", "icon", pic("chevron-left"), w("bookBack"));
  const select = make("select", "pd-select");
  select.setAttribute("aria-label", w("bookPart"));
  select.append(new Option(w("bookCover"), ""), ...sections.map((s) => new Option(s.label)));
  select.options[0].hidden = true;
  const words_ = make("span");
  words_.setAttribute("aria-live", "polite");
  const forth = key("outline", "icon", pic("chevron-right"), w("bookOn"));
  foot.append(back, words_, forth);
  root.append(stand, foot, home);
  root.dataset.ready = "";

  let page = Number(root.dataset.page ?? (covers ? 0 : 1));
  let two = null;
  let wide = 0;
  let high = 0;
  let plan;
  let turner = null;
  let sides = [];
  let blank;
  let casts = {};
  let grounds = {};
  let blocks = {};
  let tabs = [];
  let view = 0;

  const viewOf = (p) => {
    const i = plan.sides.findIndex((s) => s.number === clamp(p, 1, count));
    if (covers && p <= 0) return plan.first;
    if (covers && p > count) return plan.last;
    return two ? Math.ceil(i / 2) : Math.max(0, i);
  };
  const numbers = (v) =>
    plan.at(v).flatMap((i) => (i === null ? [] : (plan.sides[i]?.number ?? [])));
  const pageOf = (v) => numbers(v)[0] ?? (v <= plan.first ? 0 : count + 1);
  const there = (v) => v >= plan.first && v <= plan.last;

  /** Puts everything that lies flat where the leaves in the air leave it. */
  const show = (move) => {
    const end = plan.sides.length - 1;
    const left = plan.at(move.left)[0];
    const right = plan.at(move.right)[1];
    const opened = two && covers;
    sides.forEach((s, i) => {
      const isLeft = two && i % 2 === 1;
      const flat = i === left || i === right;
      // The inside of a cover stays under the pages on it.
      const board =
        opened && ((i === 1 && move.left > 0) || (i === end - 1 && move.right < plan.last));
      s.style.zIndex =
        flat && !(board && i !== left && i !== right) ? (board ? "1" : "3") : board ? "1" : "0";
      // A page that waits lies under one that is open. Never clear or hidden: the browser would drop its picture.
      const alone = !flat && !board && two && (isLeft ? left === null : right === null);
      const by = ["page", "blank"].includes(s.dataset.kind) ? wide : wide + BOARD;
      s.style.transform = alone
        ? `translateX(${isLeft ? by : -by}px) scale(0.97)`
        : "translateX(0px)";
    });
    const total = Math.max(1, plan.last - plan.first);
    const done =
      move.stops.reduce(
        (sum, stop, i) => sum + (i ? (stop - move.stops[i - 1]) * (move.over[i - 1] ?? 0) : stop),
        0,
      ) - plan.first;
    for (const s of ["left", "right"]) {
      const cast = casts[s];
      const { reach, dark } = move.shadows[s];
      if (cast) {
        cast.style.transform = `scaleX(${reach.toFixed(4)})`;
        // Beside a closed book there is no page for the shadow to fall on.
        cast.style.opacity = two && (s === "left" ? left : right) === null ? "0" : dark.toFixed(3);
      }
      const block = blocks[s];
      const share = s === "left" ? done / total : 1 - done / total;
      const some =
        s === "left"
          ? move.left > (opened ? 1 : covers ? 0 : plan.first - 1)
          : move.right < (opened ? plan.last - 1 : covers ? plan.last : plan.last + 1);
      if (block) block.style.transform = `scaleX(${some ? clamp(share, 0.12, 1).toFixed(3) : 0})`;
    }
    /** Something each view has, between two of them as far as the leaves are. */
    const between = (of) =>
      move.stops.reduce(
        (sum, stop, i) =>
          sum + (i ? (of(stop) - of(move.stops[i - 1])) * (move.over[i - 1] ?? 0) : of(stop)),
        0,
      );
    // A closed book stands in the middle, and slides to one side as its cover opens.
    const at = between((v) => (!opened ? 0 : v === 0 ? -wide / 2 : v === plan.last ? wide / 2 : 0));
    paper.style.transform = `translateX(${at.toFixed(2)}px)`;
    // Only under a cover that nearly lies: beside it one would see where the shadow is cut.
    const near = (x) => Math.max(0, x * 4 - 3).toFixed(3);
    if (grounds.left)
      grounds.left.style.opacity = near(between((v) => (opened && v === 0 ? 0 : 1)));
    if (grounds.right)
      grounds.right.style.opacity = near(between((v) => (opened && v === plan.last ? 0 : 1)));
  };

  function sideOf(s, i) {
    const isLeft = two && i % 2 === 1;
    const hard = s.kind === "cover" || s.kind === "inside";
    const round = hard ? 9 : 6;
    const el = box(
      `width:${hard ? wide + BOARD : wide}px;height:${hard ? high + BOARD * 2 : high}px;top:${hard ? -BOARD : 0}px;` +
        `left:${isLeft ? (hard ? -BOARD : 0) : two ? wide : 0}px;border-radius:${isLeft ? `${round}px 2px 2px ${round}px` : `2px ${round}px ${round}px 2px`}`,
      "pd-book-side",
    );
    el.dataset.sideNo = i;
    el.dataset.kind = s.kind;
    const deg = (d) => {
      const span = hide(make("span"));
      span.style.setProperty("--deg", `${d}deg`);
      return span;
    };
    if (s.kind === "cover") {
      const own = s.front ? coverFront : coverBack;
      if (own) el.append(own);
      const hinge = deg(s.front || !two ? 90 : 270);
      hinge.className = "pd-book-hinge";
      el.append(hinge);
    }
    if (s.kind === "inside")
      el.append(
        box(
          `top:${BOARD}px;bottom:${BOARD}px;left:${isLeft ? BOARD : 0}px;right:${isLeft ? 0 : BOARD}px`,
          "pd-book-inside",
          "span",
        ),
      );
    if (s.kind === "page") {
      // Under the page, so that a picture that fills it covers the number.
      const no = make("span", "pd-book-number", String(s.number));
      no.style[isLeft ? "left" : "right"] = "1rem";
      el.append(no, sheets[s.number - 1]);
    }
    if (!hard) {
      const dim = deg(isLeft ? 270 : 90);
      dim.className = "pd-book-shade";
      dim.style.boxShadow = `inset ${isLeft ? "1px" : "-1px"} 0 0 rgb(20 12 8/0.09)`;
      el.append(dim);
    }
    return el;
  }

  function build() {
    turner?.stop();
    turner = null;
    home.append(...[coverFront, ...sheets, coverBack].filter(Boolean));
    paper.replaceChildren();
    plan = bookPlan(count, covers, two);
    view = clamp(viewOf(page), plan.first, plan.last);
    const room = Math.ceil(high * 0.075) + BOARD + 4;
    const beside = two ? wide * 2 : wide;
    root.style.setProperty("--page-w", `${wide}px`);
    root.style.setProperty("--page-h", `${high}px`);
    root.toggleAttribute("data-two", two);
    stand.style.height = `${high + room * 2}px`;
    paper.style.cssText = `width:${beside}px;height:${high}px;top:${room}px;left:calc(50% - ${two ? wide : wide / 2}px)`;
    casts = {};
    grounds = {};
    blocks = {};
    for (const s of two ? ["left", "right"] : ["right"]) {
      grounds[s] = hide(
        box(
          `top:${high * 0.03}px;bottom:-6px;left:${two ? (s === "left" ? 6 : wide) : 2}px;width:${two ? wide - 6 : wide - 4}px`,
          "pd-book-ground",
          "span",
        ),
      );
      paper.append(grounds[s]);
    }
    sides = plan.sides.map(sideOf);
    paper.append(...sides);
    for (const s of two ? ["left", "right"] : ["right"]) {
      const left = s === "left";
      const edges = hide(
        box(
          `height:${high - 2}px;${left ? "right" : "left"}:100%;transform-origin:${left ? "100% 0" : "0 0"};border-radius:${left ? "3px 0 0 3px" : "0 3px 3px 0"}`,
          "pd-book-edges",
          "span",
        ),
      );
      const cast = hide(
        box(
          `width:${wide}px;height:${high}px;left:${left ? 0 : two ? wide : 0}px`,
          "pd-book-cast",
          "span",
        ),
      );
      const fall_ = box(`transform-origin:${left ? "100% 0" : "0 0"}`, "", "span");
      fall_.style.setProperty("--deg", left ? "270deg" : "90deg");
      cast.append(fall_);
      blocks[s] = edges;
      casts[s] = fall_;
      paper.append(edges, cast);
    }
    const spare = box(`width:${wide}px;height:${high}px`, "pd-book-blank");
    blank = make("span");
    spare.append(blank);
    const air = hide(
      box(`left:${two ? wide : 0}px;width:${wide}px;height:${high}px`, "pd-book-air"),
    );
    const host = make("div");
    air.append(host);
    paper.append(spare, air);
    const tabbed = two && sections.length && sections.length <= 9 ? sections : [];
    tabs = tabbed.map((s, i) => {
      const b = make("button", "pd-book-tab");
      b.type = "button";
      b.append(make("span", "", s.label));
      b.style.top = `${16 + (i * (high - 32)) / tabbed.length}px`;
      b.style.height = `${(high - 32) / tabbed.length - 6}px`;
      b.style.background =
        s.color ?? "color-mix(in oklab, var(--cover, var(--primary)) 82%, black)";
      b.addEventListener("click", () => goTo(viewOf(s.page)));
      paper.append(b);
      return b;
    });
    if (sections.length && !tabs.length) back.after(select);
    else select.remove();
    turner = new PageTurner(view, {
      host,
      pieces: two ? 11 : 9,
      faces: (from, to) => {
        const front = sides[plan.at(from)[1]];
        const behind = two ? sides[plan.at(to)[0]] : null;
        const kind = plan.sides[plan.at(from)[1]]?.kind;
        const other = two ? plan.sides[plan.at(to)[0]]?.kind : undefined;
        return {
          front: front ?? blank,
          back: behind ?? blank,
          rigid: kind === "cover" || other === "cover",
        };
      },
      show,
      onMoment: (m) => tell(root, "pd:moment", { moment: m }),
    });
    turner.land();
    render();
    ahead();
  }
  const ahead = () => !calm() && turner?.prepare(there);

  function render() {
    const seen = numbers(view);
    const said = seen.length
      ? w("bookPage", seen.length > 1 ? w("bookAnd", seen[0], seen[1]) : seen[0], count)
      : view === plan.first
        ? w("bookFront")
        : w("bookEnd");
    say(words_, said);
    stand.setAttribute("aria-label", w("bookHint", label, said));
    back.disabled = view <= plan.first;
    forth.disabled = view >= plan.last;
    const upTo = seen.length ? Math.max(...seen) : view === plan.first ? 0 : count;
    const section = sections.filter((s) => s.page <= upTo).at(-1);
    select.value = section?.label ?? "";
    const open = new Set(plan.at(view));
    sides.forEach((s, i) => {
      s.inert = !open.has(i);
      if (!open.has(i) || s.dataset.kind === "inside") s.setAttribute("aria-hidden", "true");
      else s.removeAttribute("aria-hidden");
    });
    const shut = covers && (view === plan.first || view === plan.last);
    tabs.forEach((b, i) => {
      const s = sections[i];
      const passed = viewOf(s.page) <= view && view < plan.last;
      b.toggleAttribute("data-passed", passed);
      if (section === s) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
      b.tabIndex = shut ? -1 : 0;
      b.style.left = passed ? "auto" : "calc(100% - 4px)";
      b.style.right = passed ? "calc(100% - 4px)" : "auto";
      b.style.translate = shut
        ? passed
          ? "24px 0"
          : "-24px 0"
        : section === s
          ? "0 0"
          : passed
            ? "5px 0"
            : "-5px 0";
      b.style.opacity = shut ? 0 : 1;
      b.style.pointerEvents = shut ? "none" : "";
    });
  }

  const tellPage = (v) => {
    page = pageOf(v);
    view = clamp(viewOf(page), plan.first, plan.last);
    render();
    if (turner && !turner.moving) {
      turner.land(view);
      ahead();
    }
    tell(root, "pd:change", { page });
  };
  /** Someone does something else before the last pages came by: then they lie there at once. */
  const settle = () => turner?.riffling && turner.land();
  const can = (dir) => there((turner?.view ?? view) + dir);
  const step_ = (dir, corner) => {
    if (!can(dir)) return;
    if (!turner) return;
    const to = turner.view + dir;
    if (calm()) turner.land(to);
    else turner.press(dir, there, corner);
    tellPage(to);
  };
  const goTo = (to) => {
    if (!turner) return;
    settle();
    if (to === turner.view || !there(to)) return;
    if (Math.abs(to - turner.view) === 1) return step_(to > turner.view ? 1 : -1);
    if (calm()) turner.land(to);
    // Page by page: all of them at once would hold up the first leaf.
    else turner.riffle(wayTo(turner.view, to), there);
    tellPage(to);
  };
  back.addEventListener("click", () => step_(-1));
  forth.addEventListener("click", () => step_(1));
  select.addEventListener("change", () => {
    const s = sections.find((x) => x.label === select.value);
    if (s) goTo(viewOf(s.page));
  });
  // The page was changed from outside.
  new MutationObserver(() => {
    const p = Number(root.dataset.page);
    if (!Number.isNaN(p) && p !== page && plan) goTo(viewOf(p));
  }).observe(root, { attributeFilter: ["data-page"] });

  let held = null;
  let noClick = false;
  let peeking = false;
  const placeOf = (e) => {
    const r = paper.getBoundingClientRect();
    const spine = two ? r.left + r.width / 2 : r.left;
    return { x: e.clientX - spine, y: (e.clientY - r.top) / Math.max(1, r.height) };
  };
  const letGo = (cancel) => {
    const d = held;
    held = null;
    grip.style.pointerEvents = "none";
    if (d?.held && turner?.release(cancel)) tellPage(turner.view);
  };
  stand.addEventListener("pointerdown", (e) => {
    noClick = false;
    if (e.button !== 0 || !e.isPrimary || held || up(e, ".pd-book-tab")) return;
    const { x, y } = placeOf(e);
    if (y < -0.02 || y > 1.02 || Math.abs(x) > wide + BOARD) return;
    held = {
      id: e.pointerId,
      x: e.clientX,
      y,
      from: x < 0 ? -1 : 1,
      edge: Math.abs(x) > wide - 46,
      moved: false,
      held: false,
    };
  });
  stand.addEventListener("pointermove", (e) => {
    const t = turner;
    if (!t) return;
    const d = held;
    if (!d) {
      if (e.pointerType !== "mouse" || calm()) return;
      const { x, y } = placeOf(e);
      const over =
        x > wide - 52 && x < wide + BOARD && Math.abs(y - 0.5) > 0.2 && Math.abs(y - 0.5) < 0.52;
      // The leaves are printed for the corner the hand is near to.
      if (Math.abs(y - 0.5) > 0.1 && t.lean(y < 0.5)) ahead();
      if (over === peeking || (over && (t.moving || !can(1)))) return;
      peeking = over;
      t.peek(over, y < 0.5 ? -1 : 1);
      return;
    }
    if (d.id !== e.pointerId) return;
    if (e.pointerType === "mouse" && !e.buttons) return letGo(true);
    const gone = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(gone) < SLOP) return;
      d.moved = true;
      try {
        stand.setPointerCapture(e.pointerId);
      } catch {
        // A pointer the browser no longer follows; the pull works without.
      }
      const dir = gone < 0 ? 1 : -1;
      settle();
      if (calm() || !can(dir)) return;
      const at = placeOf(e);
      const start = at.x - gone;
      // The point under the hand stays there. A leaf that is not under the hand moves as far as the hand does.
      const mine = dir > 0 ? start > 0 : two && start < 0;
      const s = mine ? clamp(Math.abs(start) / wide, 0.35, 1) : 1;
      const [x0, base] = [d.x, placeOf(e).x - e.clientX];
      const gain = two ? 1.25 : 2;
      t.hold(
        dir,
        s,
        (d.y - 0.5) * 2,
        (x) => (mine ? x + base : dir * wide + (x - x0) * gain),
        e.clientX,
      );
      d.held = true;
      d.from = dir;
      grip.style.pointerEvents = "auto";
    }
    if (d.held) t.follow(e.clientX);
  });
  stand.addEventListener("pointerup", (e) => {
    const d = held;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      held = null;
      // A click on the outer edge turns; anywhere else it belongs to what is on the page.
      const shut = covers && (view === plan.first || view === plan.last);
      if ((d.edge || shut) && !e.target.closest(FIELDS)) step_(d.from, (d.y - 0.5) * 2);
      return;
    }
    noClick = true;
    setTimeout(() => (noClick = false), 60);
    if (calm() && Math.abs(e.clientX - d.x) > wide * 0.15) step_(e.clientX < d.x ? 1 : -1);
    letGo(false);
  });
  stand.addEventListener("pointercancel", () => letGo(true));
  stand.addEventListener("pointerleave", () => {
    if (peeking) turner?.peek(false);
    peeking = false;
  });
  stand.addEventListener(
    "click",
    (e) => {
      if (!noClick) return;
      noClick = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  stand.addEventListener("dragstart", (e) => e.preventDefault());
  root.addEventListener("keydown", (e) => {
    if (
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.closest("input,textarea,select,[contenteditable=true]")
    )
      return;
    const to = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (to) step_(to);
    else if (e.key === "Home") goTo(plan.first);
    else if (e.key === "End") goTo(plan.last);
    else return;
    e.preventDefault();
  });

  const measure = () => {
    const width = root.clientWidth;
    if (!width) return;
    const pair = mode === "two" || (mode === "auto" && width >= TWO);
    const beside = pair && sections.length && sections.length <= 9 ? 38 : pair ? 14 : 12;
    const W = Math.max(
      120,
      Math.floor(
        pair ? Math.min(maxPage, (width - beside * 2) / 2) : Math.min(maxPage, width - beside * 2),
      ),
    );
    if (pair === two && W === wide) return;
    two = pair;
    wide = W;
    high = Math.round(wide / ratio);
    build();
  };
  measure();
  new ResizeObserver(measure).observe(root);
  // What was printed is thrown away when something on a page changes, and done again once it is quiet.
  let later;
  const changed = () => {
    turner?.forget();
    clearTimeout(later);
    later = setTimeout(ahead, 300);
  };
  new MutationObserver((records) => {
    const onPage = ({ target }) => {
      const el = (target instanceof Element ? target : target.parentElement)?.closest(
        "[data-side-no]",
      );
      // The copies on the leaves have the mark as well.
      return !!el && el !== target && el.parentElement === paper;
    };
    if (records.some(onPage)) changed();
  }).observe(paper, { subtree: true, childList: true, characterData: true, attributes: true });
  paper.addEventListener("change", changed);
});

// ---- Pack opening
const RARITIES = {
  common: { label: "Common", color: "#8A8F98", level: 0 },
  uncommon: { label: "Uncommon", color: "#2B8A72", level: 0 },
  rare: { label: "Rare", color: "#3E74C9", level: 1 },
  epic: { label: "Epic", color: "#8A56C4", level: 2 },
  legendary: { label: "Legendary", color: "#E0962A", level: 3 },
};
/** What comes after what. A press turns the top card over, the next one puts it away, and after the last all are laid out. */
const flow = (s, did, cards) => {
  if (did === "skip") return s.phase === "cards" ? { ...s, phase: "end", up: false } : s;
  if (did === "open")
    return s.phase === "sealed" ? { phase: cards ? "cards" : "end", at: 0, up: false } : s;
  if (s.phase !== "cards") return s;
  if (did === "turn") return s.up ? s : { ...s, up: true };
  if (!s.up) return s;
  return s.at + 1 < cards
    ? { phase: "cards", at: s.at + 1, up: false }
    : { ...s, phase: "end", up: false };
};
/** In the pack. */
const SEALED = { x: 0, y: -8, scale: 0.86, turn: 0 };
/** Rows for the cards at the end: as large as the room allows, the last row in the middle. */
const spread = (n, wide, high, card, label = 30, gap = 12) => {
  let best = { columns: 1, scale: 0 };
  for (let columns = 1; columns <= Math.max(1, n); columns++) {
    const rows = Math.ceil(n / columns);
    const scale = Math.min(
      (wide - gap * (columns - 1)) / columns / card.w,
      ((high - gap * (rows - 1)) / rows - label) / card.h,
      0.72,
    );
    if (scale > best.scale + 0.001) best = { columns, scale };
  }
  const { columns, scale } = best;
  const rows = Math.ceil(n / columns);
  const [cw, ch] = [card.w * scale + gap, card.h * scale + label + gap];
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / columns);
    const inRow = Math.min(columns, n - row * columns);
    return {
      x: ((i % columns) - (inRow - 1) / 2) * cw,
      y: (row - (rows - 1) / 2) * ch - label / 2,
      scale,
      turn: 0,
    };
  });
};
/** Folds of the strip on a pack: a little aslant, so that it curls up and away. */
const STRIP = 20;
const stripFolds = (wide) =>
  Array.from({ length: STRIP }, (_, k) => ({ x: (k / STRIP) * wide, y: 0, dx: 0.2, dy: 0.98 }));
/** How the strip hangs when `torn` of it is torn off, from the right to the left. */
const curl = (torn) => {
  const over = (s) => (s <= 0 ? 0 : 3.35 * (1 - Math.exp(-s / 0.17)));
  const tear = 1 - torn;
  return Array.from({ length: STRIP }, (_, k) =>
    k ? over((k + 0.5) / STRIP - tear) - over((k - 0.5) / STRIP - tear) : 0,
  );
};
/** The teeth of a cut edge and the rough line of a tear, the same for one pack every time. */
const outlines = (wide, high, tear, seed) => {
  const rough = (i) => {
    const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    return v - Math.floor(v) - 0.5;
  };
  const teeth = 22;
  const zig = (y, by) =>
    Array.from({ length: teeth * 2 + 1 }, (_, i) => [
      (i / (teeth * 2)) * wide,
      y + (i % 2 ? by : 0),
    ]);
  // A notch on both sides says where to begin.
  const line = Array.from({ length: 45 }, (_, i) => [
    7 + (i / 44) * (wide - 14),
    tear + rough(i) * high * 0.009 + Math.sin(i / 5 + seed) * high * 0.004,
  ]);
  const ends = (by) => [[0, tear + by], ...line, [wide, tear + by]];
  return {
    whole: [
      ...zig(0, high * 0.012),
      [wide, tear - 5],
      [wide - 7, tear],
      [wide, tear + 5],
      ...zig(high, -high * 0.012).reverse(),
      [0, tear + 5],
      [7, tear],
      [0, tear - 5],
    ],
    strip: [...zig(0, high * 0.012), ...ends(-5).reverse()],
    body: [...ends(5), ...zig(high, -high * 0.012).reverse()],
  };
};
const outline = (p) =>
  `polygon(${p.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(",")})`;
const RIDGES =
  "repeating-linear-gradient(90deg,rgb(0 0 0/0.24) 0 1.5px,rgb(0 0 0/0.08) 1.5px 3px,#0000 3px 5px)";
const bare = (from) => {
  const copy = from.cloneNode(true);
  for (const e of [copy, ...copy.querySelectorAll("[id]")]) e.removeAttribute("id");
  return copy;
};
/** What is printed on the wrapper, with its seals. */
const print = (front) => {
  const e = make("div", "pd-packs-print");
  e.append(bare(front), hide(make("i")), hide(make("i")), hide(make("i")));
  return e;
};
/** It leans to where the hand is, and swings back when it is let go. */
const tilt = (area, card, disabled) => {
  const FREE = { stiffness: 120, damping: 11 };
  const HARD = { stiffness: 260, damping: 24 };
  const m = new Springs({ x: 0, y: 0, lift: 0 }, HARD, ({ x, y, lift }) => {
    card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(3)}deg) rotateY(${(x * 7).toFixed(3)}deg) scale(${(1 + 0.015 * lift).toFixed(4)})`;
  });
  const at = (e) => {
    if (calm() || disabled()) return;
    const r = area.getBoundingClientRect();
    const share = (v) => clamp(v * 2 - 1, -1, 1) * (e.buttons ? 1.25 : 1);
    m.to(
      {
        x: share((e.clientX - r.left) / r.width),
        y: share((e.clientY - r.top) / r.height),
        lift: e.buttons ? 0.55 : 1,
      },
      { set: HARD },
    );
  };
  const leave = () => m.to({ x: 0, y: 0, lift: 0 }, { set: FREE });
  for (const name of ["pointerenter", "pointermove", "pointerdown", "pointerup"])
    area.addEventListener(name, at);
  for (const name of ["pointerleave", "pointercancel"]) area.addEventListener(name, leave);
  return leave;
};
/** Bits of cut paper that fly up and come down. */
const burst = (host, color, count, reach) => {
  if (calm() || !host.animate) return;
  const shapes = [
    "polygon(0 0,100% 0,100% 100%,0 100%)",
    "polygon(50% 0,100% 100%,0 100%)",
    "polygon(0 0,100% 50%,0 100%)",
    "circle(50%)",
  ];
  const inks = [
    color,
    `color-mix(in oklab,${color} 55%,#F7ECD8)`,
    "#F7ECD8",
    `color-mix(in oklab,${color} 78%,black)`,
  ];
  for (let i = 0; i < count; i++) {
    const size = 6 + Math.random() * 8;
    const bit = box(
      `width:${size}px;height:${size * (0.6 + Math.random() * 0.8)}px;background:${inks[i % 4]};clip-path:${shapes[i % shapes.length]}`,
      "",
      "i",
    );
    host.append(bit);
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const far = reach * (0.55 + Math.random() * 0.7);
    const [x, y] = [Math.cos(a) * far, Math.sin(a) * far * 0.85 - reach * 0.25];
    const spin = (Math.random() - 0.5) * 900;
    const run = bit.animate(
      [
        {
          transform: "translate3d(0,0,0) scale(.4)",
          opacity: 1,
          easing: "cubic-bezier(.12,.7,.3,1)",
        },
        {
          transform: `translate3d(${x}px,${y}px,0) rotate(${spin * 0.6}deg)`,
          opacity: 1,
          offset: 0.34,
          easing: "cubic-bezier(.45,0,.85,.7)",
        },
        {
          transform: `translate3d(${x * 1.2}px,${y + reach * 1.1}px,0) rotate(${spin}deg)`,
          opacity: 0,
        },
      ],
      { duration: 1100 + Math.random() * 700, fill: "forwards" },
    );
    run.onfinish = () => bit.remove();
  }
};
const SOFT = { stiffness: 190, damping: 23 };
const FLIPS = [
  { stiffness: 170, damping: 19 },
  { stiffness: 110, damping: 16 },
  { stiffness: 62, damping: 13 },
  { stiffness: 34, damping: 10 },
];

/** A sealed pack. Pull along its upper edge from either side and the foil comes off in a strip. */
function sealed(pack, size, say_, open_) {
  const { w: wide, h: high } = size;
  const tear = high * 0.115;
  const shapes = outlines(
    wide,
    high,
    tear,
    pack.id.length + (pack.id.codePointAt(pack.id.length - 1) ?? 0),
  );
  const el = box(
    `width:${wide}px;height:${high}px;margin-left:${-wide / 2}px;margin-top:${-high / 2 - 20}px`,
    "pd-packs-wrap",
  );
  el.dataset.slot = "pack";
  const leaning = make("div", "pd-packs-full");
  const wrap = make("div", "pd-packs-full");
  const shadow = hide(make("span", "pd-packs-shadow"));
  const body = make("div", "pd-packs-full");
  body.style.clipPath = outline(shapes.body);
  const inner = box(`clip-path:${outline(shapes.body)};top:1.6px;bottom:-1.6px`, "pd-packs-full");
  const lift = box(`position:absolute;left:0;right:0;top:-1.6px;height:${high}px`);
  lift.append(print(pack.front));
  inner.append(lift);
  body.append(hide(make("span", "pd-packs-foil")), inner);
  const top = make("div", "pd-packs-full");
  top.style.clipPath = outline(shapes.whole);
  top.append(print(pack.front));
  wrap.append(shadow, body, top);
  leaning.append(wrap);
  el.append(leaning);
  const state = {
    seat: -1,
    open: false,
    strip: null,
    printed: false,
    ready: new Map(),
    dead: false,
    fell: false,
    hosts: {},
    face: null,
  };
  const grab = hide(make("span", "pd-packs-grab"));
  const level = tilt(el, leaning, () => state.seat !== 0 || state.open);

  /** The faces the strips are copied from, and the two places they hang in. */
  const prepare = () => {
    if (state.printed) return;
    state.printed = true;
    const store = hide(box("visibility:hidden", "pd-packs-full"));
    const face = make("div", "pd-packs-full");
    face.append(print(pack.front));
    const turned = make("div", "pd-packs-full");
    const flipped = box("scale:-1 1", "pd-packs-full");
    flipped.append(print(pack.front));
    turned.append(flipped);
    const back = box(
      `background:${RIDGES} 0 0/100% 7% no-repeat,linear-gradient(90deg,#b4b7be,#cfd1d6 30%,#bfc2c8 62%,#aeb1b8)`,
      "pd-packs-full",
    );
    store.append(face, turned, back);
    const hung = box(
      "perspective:900px;perspective-origin:50% 20%;pointer-events:none",
      "pd-packs-full",
    );
    for (const dir of [1, -1]) {
      state.hosts[dir] = box(
        `transform:scaleX(${dir});transform-style:preserve-3d`,
        "pd-packs-full",
      );
      hung.append(state.hosts[dir]);
    }
    wrap.append(store, hung);
    state.face = { 1: face, [-1]: turned, back };
  };
  const strips = (dir) => {
    const shape = dir > 0 ? shapes.strip : shapes.strip.map(([x, y]) => [wide - x, y]).reverse();
    return new Sheet(state.hosts[dir], {
      w: wide,
      h: high,
      folds: stripFolds(wide),
      front: state.face[dir],
      back: state.face.back,
      shape,
      dark: 0.42,
      patient: true,
    });
  };
  // While nobody pulls and the browser has nothing else to do, the strips are printed a piece at a time.
  const more = () => {
    if (state.dead || state.strip || state.seat || state.open || calm()) return;
    prepare();
    for (const dir of [-1, 1]) {
      const there = state.ready.get(dir);
      if (there?.print(1)) continue;
      if (!there) {
        const sheet = strips(dir);
        sheet.rest(curl(0));
        state.ready.set(dir, sheet);
      }
      return idle(more);
    }
  };
  const off_ = () => {
    const s = state.strip;
    if (!s || s.done) return;
    s.done = true;
    say_("open");
    open_();
    // The strip is in the hand; the hand lets it go.
    const to = s.dir;
    state.hosts[to].animate?.(
      [
        { transform: `scaleX(${to}) translate3d(0,0,0)`, opacity: 1 },
        {
          transform: `scaleX(${to}) translate3d(${-wide * 0.3}px,${-high * 0.16}px,0) rotate(-16deg)`,
          opacity: 1,
          offset: 0.35,
          easing: "cubic-bezier(.4,0,.8,.5)",
        },
        {
          transform: `scaleX(${to}) translate3d(${-wide * 0.6}px,${high * 0.95}px,0) rotate(-96deg)`,
          opacity: 1,
          offset: 0.94,
        },
        {
          transform: `scaleX(${to}) translate3d(${-wide * 0.62}px,${high * 1.05}px,0) rotate(-100deg)`,
          opacity: 0,
        },
      ],
      { duration: 1050, easing: "cubic-bezier(.2,.8,.4,1)", fill: "forwards" },
    );
  };
  /** `dir` 1 tears from the right to the left, -1 from the left to the right. */
  const begin = (dir) => {
    if (state.strip) return state.strip;
    prepare();
    const sheet = state.ready.get(dir) ?? strips(dir);
    state.ready.delete(dir);
    sheet.bend(curl(0));
    const s = { sheet, dir, done: false, tick: 0 };
    s.part = new Spring(0, { stiffness: 420, damping: 36 }, (at) => {
      sheet.bend(curl(at));
      wrap.style.transform = `rotate(${(at * dir * 1.6).toFixed(3)}deg) translate3d(${(at * dir * 5).toFixed(2)}px,0,0)`;
      if (at - s.tick > 0.05) {
        s.tick = at;
        say_("tear");
      }
      if (at > 0.985) off_();
    });
    state.strip = s;
    // The strip lies exactly on what it takes the place of; that goes once the strip was painted.
    const painted = () => {
      if (state.strip !== s) return;
      if (!sheet.ready) {
        sheet.bend(curl(s.part.at));
        return requestAnimationFrame(painted);
      }
      requestAnimationFrame(() => state.strip === s && (top.style.opacity = "0"));
    };
    requestAnimationFrame(painted);
    return s;
  };
  const whole = (dir = -1) => {
    if (state.seat || state.open) return;
    if (calm()) return open_();
    begin(dir).part.to(1.02, { set: { stiffness: 34, damping: 11 } });
  };
  let press = null;
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || state.seat || state.open) return;
    const r = el.getBoundingClientRect();
    const y = (e.clientY - r.top) / r.height;
    el.setPointerCapture(e.pointerId);
    press = {
      id: e.pointerId,
      x: e.clientX,
      from: (e.clientX - r.left) / r.width,
      tears: y < 0.34,
      moved: false,
    };
    say_("grab");
  });
  el.addEventListener("pointermove", (e) => {
    const p = press;
    if (!p || p.id !== e.pointerId) return;
    const gone = e.clientX - p.x;
    if (!p.moved) {
      if (Math.abs(gone) < 6) return;
      p.moved = true;
    }
    if (!p.tears || calm()) return;
    const s = state.strip ?? begin(gone < 0 ? 1 : -1);
    if (s.done) return;
    // The tear is under the finger, and what is torn stays torn.
    const start = s.dir > 0 ? Math.max(0.7, p.from) : Math.min(0.3, p.from);
    const now = start + gone / wide;
    const torn = s.dir > 0 ? 1 - now : now;
    if (torn > s.part.target)
      s.part.to(torn > 0.93 ? 1.02 : torn, { set: { stiffness: 420, damping: 36 } });
  });
  el.addEventListener("pointerup", (e) => {
    const p = press;
    press = null;
    if (!p || p.id !== e.pointerId) return;
    if (!p.moved || calm()) return whole(p.from < 0.5 ? -1 : 1);
    if ((state.strip?.part.target ?? 0) > 0.7) whole(state.strip.dir);
  });
  el.addEventListener("pointercancel", () => (press = null));

  return {
    el,
    tear: () => !state.strip?.done && whole(state.strip?.dir ?? -1),
    place({ seat, open, away, step, far }) {
      const was = state.open;
      state.seat = seat;
      state.open = open;
      el.style.zIndex = open ? 88 : 30 - seat;
      el.style.translate = `${seat * step + (away ? far : 0)}px ${seat * -7}px`;
      el.style.rotate = `${seat * 5 + (away ? 9 : 0)}deg`;
      el.style.scale = String(1 - seat * 0.05);
      el.style.opacity = seat > 2 ? 0 : 1;
      el.toggleAttribute("data-open", open);
      shadow.style.opacity = open ? 0 : "";
      if (open) top.style.opacity = "0";
      if (seat === 0 && !open) {
        el.append(grab);
        idle(more);
      } else grab.remove();
      if (open) level();
      // The rest of the wrapper falls away and leaves the cards.
      if (open && !was && !state.fell && !calm() && body.animate) {
        state.fell = true;
        body.animate(
          [
            { transform: "translate3d(0,0,0)", opacity: 1, easing: "cubic-bezier(.3,0,.7,.4)" },
            {
              transform: `translate3d(0,${high * 0.14}px,0) rotate(-0.8deg)`,
              opacity: 1,
              offset: 0.3,
              easing: "cubic-bezier(.5,.1,.9,.6)",
            },
            {
              transform: `translate3d(${-wide * 0.08}px,${high * 1.25}px,0) rotate(-7deg)`,
              opacity: 1,
              offset: 0.92,
            },
            {
              transform: `translate3d(${-wide * 0.09}px,${high * 1.35}px,0) rotate(-8deg)`,
              opacity: 0,
            },
          ],
          { duration: 760, fill: "forwards" },
        );
      }
    },
    remove() {
      state.dead = true;
      state.strip?.part.stop();
      state.strip?.sheet.remove();
      for (const s of state.ready.values()) s.remove();
      el.remove();
    },
  };
}

/** One card on its way from the pack to the pile, to the row and to its place at the end. */
function card(data, back, size, onTurn, onNext) {
  const el = box(
    `width:${size.w}px;height:${size.h}px;margin-left:${-size.w / 2}px;margin-top:${-size.h / 2}px`,
    "pd-packs-card",
  );
  el.dataset.slot = "pack-card";
  const turner = make("div", "pd-packs-turner");
  const inner = make("div");
  const rear = make("div");
  rear.append(bare(back));
  const face = make("div");
  face.append(...[...data.face.childNodes].map((n) => n.cloneNode(true)));
  inner.append(rear, face);
  turner.append(inner);
  el.append(turner);
  const grab = hide(make("span", "pd-packs-grab"));
  let m = null;
  let p = {};
  let was = "";
  let wait = 0;
  let side = 1;
  const place = () => {
    const over = Math.sin(Math.PI * Math.min(1, Math.abs(m.flip.at)));
    el.style.transform = `translate3d(${m.x.at.toFixed(2)}px,${(m.y.at - over * 12).toFixed(2)}px,0) rotate(${m.turn.at.toFixed(3)}deg) scale(${(m.scale.at * (1 + over * 0.07)).toFixed(4)})`;
  };
  const flip = (at) => {
    inner.style.transform = `rotateY(${(at * 180).toFixed(2)}deg)`;
    place();
  };
  let press = null;
  el.addEventListener("pointerdown", (e) => {
    if (!p.hold || e.button !== 0) return;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    el.setPointerCapture(e.pointerId);
    m.scale.to(p.seat.scale * 0.975);
  });
  el.addEventListener("pointermove", (e) => {
    if (!press || press.id !== e.pointerId) return;
    const [dx, dy] = [e.clientX - press.x, e.clientY - press.y];
    if (!press.moved && Math.hypot(dx, dy) < 6) return;
    press.moved = true;
    if (calm()) return;
    const set = { stiffness: 700, damping: 48 };
    if (p.flipped) {
      m.x.to(p.seat.x + dx, { set });
      m.y.to(p.seat.y + dy * 0.35, { set });
      m.turn.to(dx / 17, { set });
    } else {
      // Turned by hand: it can be looked under, and laid back.
      m.flip.to(clamp(dx / (size.w * 1.05), -1, 1), { set });
      m.y.to(p.seat.y + dy * 0.12, { set });
    }
  });
  el.addEventListener("pointerup", (e) => {
    const pr = press;
    press = null;
    if (!pr || pr.id !== e.pointerId) return;
    const dx = e.clientX - pr.x;
    const speed = pr.moved ? (p.flipped ? m.x.speed / 600 : m.flip.speed / 2.4) : 0;
    m.scale.to(p.seat.scale, { set: SOFT });
    if (!p.flipped) {
      const dir = pr.moved ? Math.sign(m.flip.at || dx) || 1 : 1;
      if (!pr.moved || Math.abs(m.flip.at) > 0.42 || Math.abs(speed) > 0.7 || calm()) {
        side = dir;
        return onTurn();
      }
      m.flip.to(0, { set: FLIPS[0] });
      m.y.to(p.seat.y);
    } else if (!pr.moved || Math.abs(dx) > size.w * 0.3 || Math.abs(speed) > 1) onNext();
    else {
      m.x.to(p.seat.x, { set: SOFT });
      m.y.to(p.seat.y, { set: SOFT });
      m.turn.to(p.seat.turn, { set: SOFT });
    }
  });
  el.addEventListener("pointercancel", () => {
    press = null;
    m.flip.to(p.flipped ? side : 0, { set: SOFT });
    m.x.to(p.seat.x, { set: SOFT });
    m.y.to(p.seat.y, { set: SOFT });
    m.turn.to(p.seat.turn, { set: SOFT });
  });
  return {
    el,
    update(next) {
      p = next;
      const { seat, flipped } = p;
      if (!m) {
        const s = (at, paint) => new Spring(at, SOFT, paint);
        m = {
          x: s(seat.x, place),
          y: s(seat.y, place),
          scale: s(seat.scale, place),
          turn: s(seat.turn, place),
          flip: s(flipped ? 1 : 0, flip),
        };
      }
      el.style.zIndex = p.order;
      // The first ones are painted before the pack is torn.
      el.style.opacity = p.open ? 1 : p.ahead ? 0.001 : 0;
      el.style.transition = p.fade ? "opacity 160ms" : "none";
      if (p.hold) el.append(grab);
      else grab.remove();
      const now = `${seat.x}|${seat.y}|${seat.scale}|${seat.turn}|${flipped}|${p.wait}`;
      if (now !== was) {
        was = now;
        clearTimeout(wait);
        const go = () => {
          m.x.to(p.seat.x, { set: SOFT });
          m.y.to(p.seat.y, { set: SOFT });
          m.turn.to(p.seat.turn, { set: SOFT });
          m.scale.to(p.seat.scale, { set: SOFT });
          // The rarer, the longer it takes to come round.
          m.flip.to(p.flipped ? side : 0, { set: FLIPS[p.hold ? p.level : 0] });
        };
        if (!p.wait || calm()) go();
        else wait = setTimeout(go, p.wait);
      }
      m.x.paint(m.x.at, 0);
      m.flip.paint(m.flip.at, 0);
    },
    remove() {
      clearTimeout(wait);
      for (const s of Object.values(m ?? {})) s.stop();
      el.remove();
    },
  };
}

part(".pd-packs", (root) => {
  const packs = [...root.querySelectorAll(":scope > .pd-pack")].map((el, i) => ({
    el,
    id: el.dataset.id ?? `pack-${i}`,
    label: el.dataset.label ?? "",
    front: el.querySelector(".pd-pack-front"),
    cards: [...el.querySelectorAll(".pd-pack-cards > li")].map((li, n) => ({
      id: li.dataset.id ?? String(n),
      name: li.dataset.name ?? "",
      rarity: li.dataset.rarity,
      mark: li.dataset.mark,
      face: li,
    })),
  }));
  const back = root.querySelector(":scope > .pd-pack-back");
  if (!packs.length || !back) return;
  let rarities = RARITIES;
  try {
    if (root.dataset.rarities) rarities = { ...RARITIES, ...JSON.parse(root.dataset.rarities) };
  } catch {
    // The usual ones then.
  }
  const ratio = Number(root.dataset.ratio) || 5 / 7;
  const height = Number(root.dataset.height) || 580;
  const finish = root.dataset.finish;
  const pick = root.hasAttribute("data-pick");
  root.style.setProperty("--stage", `${height}px`);
  root.dataset.ready = "";
  root.setAttribute("role", "group");

  const night = hide(make("span", "pd-packs-night"));
  const sun = hide(make("span", "pd-packs-sun"));
  const rays = make("span");
  sun.append(rays);
  const deal = make("div", "pd-packs-deal");
  const behind = make("div", "pd-packs-deal");
  const above = make("div", "pd-packs-deal");
  above.setAttribute("aria-hidden", "true");
  deal.append(behind, above);
  const hand = hide(make("span", "pd-packs-hand"));
  const bits = hide(make("div", "pd-packs-bits"));
  const laid = make("ul", "pd-packs-end");
  const controls = make("div", "pd-packs-controls");
  const pager = make("div");
  const buttons = make("div");
  controls.append(pager, buttons);
  const main = key("", "", "");
  const skip = key("outline", "", w("packSkip"));
  const words_ = make("p", "pd-packs-words");
  const live = make("span");
  live.setAttribute("aria-live", "polite");
  const hint = make("span", "", w("packHint"));
  words_.append(live, hint);
  root.append(night, sun, deal, hand, bits, laid, controls, words_);
  let glow = null;

  let index = 0;
  let s = { phase: "sealed", at: 0, up: false };
  let round = 0;
  let page = 1;
  let W = 640;
  let wraps = new Map();
  let decks = new Map();
  let sizes = null;

  const say_ = (m) => tell(root, "pd:moment", { moment: m });
  const kind = (c) => (c?.rarity ? rarities[c.rarity] : undefined);
  const measure = () => {
    const h = Math.round(Math.min(height - 210, 372, (W * 0.6) / ratio));
    const c = { w: Math.round(h * ratio), h };
    return { h, card: c, wrapper: { w: Math.round(c.w * 1.06), h: Math.round(c.h * 1.13) } };
  };
  const opened = () => {
    const pack = packs[index];
    tell(root, "pd:open", { id: pack.id });
    go("open");
  };
  const go = (did) => {
    const pack = packs[index];
    const cards = pack.cards;
    const next = flow(s, did, cards.length);
    if (next === s) return;
    const top = s.phase === "cards" ? cards[s.at] : undefined;
    const rare = kind(top);
    const level = rare?.level ?? 0;
    s = next;
    if (did === "turn" && top) {
      say_(level ? "rare" : "turn");
      tell(root, "pd:reveal", { id: top.id, pack: pack.id });
      if (level)
        setTimeout(
          () => burst(bits, rare.color, [0, 14, 30, 54][level] ?? 0, sizes.h * 0.8),
          [0, 200, 330, 520][level],
        );
    }
    if (did === "next") say_("next");
    if (next.phase === "end") {
      say_("end");
      page = 1;
      tell(root, "pd:end", { id: pack.id });
    }
    draw();
  };
  const turn = () => go("turn");
  const onward = () => go("next");

  const draw = () => {
    const pack = packs[index];
    const cards = pack.cards;
    const n = cards.length;
    const left = packs.length - index - 1;
    const narrow = W < 560;
    const { h, card: C, wrapper } = (sizes = measure());
    // Half the width of the last pack behind, which is smaller and leans.
    const reach = 0.45 * (wrapper.w * 0.985 + wrapper.h * 0.174);
    const tiny = Math.min(0.17, (W - 40) / Math.max(1, n) / C.w - 0.02);
    const perPage = narrow ? 9 : 12;
    const shown = cards.slice((page - 1) * perPage, page * perPage);
    const many = n > perPage;
    const seats = spread(shown.length, W - (narrow ? 24 : 56), height - 118 - (many ? 44 : 0), C);
    const topOf = -46;
    const seatOf = (i) => {
      if (s.phase === "sealed") return SEALED;
      if (s.phase === "end") {
        const seat = seats[i - (page - 1) * perPage];
        return seat ? { ...seat, y: seat.y - 26 } : { x: 0, y: height * 0.7, scale: 0.3, turn: 0 };
      }
      if (i < s.at)
        return {
          x: (i - (n - 1) / 2) * (C.w * tiny + 8),
          y: height / 2 - 92,
          scale: tiny,
          turn: 0,
        };
      const under = i - s.at;
      const lean = [0, -2.2, 1.7, -1.1][Math.min(3, under)] ?? 0;
      return {
        x: under ? lean * 1.2 : 0,
        y: topOf + Math.min(3, under) * -1.5,
        scale: under ? 0.985 : 1,
        turn: under ? lean : 0,
      };
    };
    const top = s.phase === "cards" ? cards[s.at] : undefined;
    const rare = kind(top);
    const level = rare?.level ?? 0;
    // Its colour stays while the sun goes down.
    const tone =
      kind(cards[s.phase === "end" ? n - 1 : s.up ? s.at : s.at - 1])?.color ?? "#8A8F98";

    const keys = new Set();
    packs.slice(index, index + 4).forEach((p, seat) => {
      const id = `${round} ${p.id}`;
      keys.add(id);
      let one = wraps.get(id);
      if (!one) {
        one = sealed(p, wrapper, say_, opened);
        wraps.set(id, one);
        behind.prepend(one.el);
      }
      one.place({
        seat,
        open: s.phase !== "sealed" && seat === 0,
        away: s.phase !== "sealed" && seat > 0,
        step: clamp((W / 2 - reach - 6) / 2, 0, wrapper.w * 0.17),
        far: W / 2 + wrapper.w * 0.8,
      });
    });
    for (const [id, one] of wraps)
      if (!keys.has(id)) {
        one.remove();
        wraps.delete(id);
      }
    const decked = new Set();
    // The cards of this pack, and those of the next one ahead of time.
    for (const which of [index, index + 1]) {
      const p = packs[which];
      if (!p) continue;
      const on_ = which === index;
      const shut = s.phase === "sealed" || !on_;
      p.cards.forEach((c, i) => {
        const id = `${round} ${p.id} ${c.id}`;
        decked.add(id);
        let one = decks.get(id);
        if (!one) {
          one = card(c, back, C, turn, onward);
          decks.set(id, one);
          above.append(one.el);
        }
        one.update({
          seat: shut ? SEALED : seatOf(i),
          open: !shut && (s.phase === "cards" ? i < s.at + 3 : !!seats[i - (page - 1) * perPage]),
          ahead: shut && on_ && i < 3,
          fade: on_ && s.phase === "end",
          // The pile keeps its order while it is laid out: the card on top stays on top.
          order:
            on_ && i < s.at
              ? s.phase === "end"
                ? 20 + i
                : 40 + p.cards.length + i
              : 40 + p.cards.length - i,
          flipped: !shut && (s.phase === "end" || i < s.at || (i === s.at && s.up)),
          level: kind(c)?.level ?? 0,
          hold: on_ && s.phase === "cards" && i === s.at,
          wait: on_ && s.phase === "end" ? (i % perPage) * 38 : 0,
        });
      });
    }
    for (const [id, one] of decks)
      if (!decked.has(id)) {
        one.remove();
        decks.delete(id);
      }

    const big = s.phase === "cards" && s.up && level >= 2;
    night.style.opacity = big ? (level > 2 ? 0.86 : 0.62) : 0;
    sun.style.cssText = `width:${h * 3}px;height:${h * 3}px;margin:${h * -1.5 + topOf}px 0 0 ${h * -1.5}px;scale:${big ? 1 : 0.12};opacity:${big ? 1 : 0}`;
    rays.style.setProperty("--glow", tone);
    rays.toggleAttribute("data-run", big);
    const glows = s.phase === "cards" && !s.up && level > 0 ? top.id : null;
    if (glow?.id !== glows) {
      glow?.el.remove();
      glow = null;
      if (glows) {
        const el = hide(
          box(
            `width:${C.w}px;height:${C.h}px;margin:${-C.h / 2 + topOf}px 0 0 ${-C.w / 2}px;box-shadow:0 0 0 4px ${rare.color},0 0 ${[0, 34, 52, 74][level]}px ${[0, 4, 9, 16][level]}px ${rare.color}`,
            "pd-packs-glow",
            "span",
          ),
        );
        root.insertBefore(el, deal);
        glow = { id: glows, el };
      }
    }

    const said =
      s.phase === "sealed"
        ? w("packSealed", pack.label || w("packPack"))
        : s.phase === "cards"
          ? w("packCard", s.at + 1, n) +
            (s.up ? `: ${top.name}${rare ? `, ${rare.label}` : ""}` : w("packDown"))
          : w("packFrom", n, pack.label);
    say(live, said);
    hint.hidden = s.phase !== "sealed";
    hint.style.display = s.phase === "sealed" ? "" : "none";
    words_.toggleAttribute("data-big", big);
    root.setAttribute("aria-label", pack.label ? w("packOpen", pack.label) : w("packPacks"));

    // The buttons keep their places, so the keyboard stays on them.
    const action =
      s.phase === "sealed"
        ? [w("packTear"), () => (calm() ? opened() : [...wraps.values()][0]?.tear())]
        : s.phase === "cards"
          ? s.up
            ? [s.at + 1 < n ? w("packNext") : w("packSee"), onward]
            : [w("packTurn"), turn]
          : left > 0
            ? [w("packMore", left), nextPack]
            : finish !== undefined
              ? [finish || w("packDone"), again]
              : null;
    const had = buttons.contains(document.activeElement);
    if (action) {
      say(main, action[0]);
      main.onclick = action[1];
      if (!main.isConnected) buttons.prepend(main);
    } else main.remove();
    if (s.phase === "cards" && s.at < n - 1) {
      if (!skip.isConnected) buttons.append(skip);
    } else skip.remove();
    if (had && !buttons.contains(document.activeElement)) main.focus();

    laid.hidden = s.phase !== "end";
    laid.replaceChildren();
    if (s.phase === "end") {
      laid.setAttribute("aria-label", said);
      shown.forEach((c, i) => {
        const seat = seats[i];
        if (!seat) return;
        const r = kind(c);
        const [cw, ch] = [C.w * seat.scale, C.h * seat.scale];
        const li = box(
          `width:${cw}px;height:${ch}px;left:calc(50% + ${seat.x - cw / 2}px);top:${height / 2 + seat.y - 26 - ch / 2}px`,
          "",
          "li",
        );
        const text = make("span", "pd-packs-name");
        if (r) text.append(hide(box(`background:${r.color}`, "", "i")));
        // The name is on the card.
        text.append(make("span", "pd-sr-only", r ? `${c.name}, ` : c.name));
        if (r) text.append(make("span", "", r.label));
        if (c.mark) text.append(make("em", "", c.mark));
        if (pick) {
          const b = make("button");
          b.type = "button";
          b.append(text);
          b.addEventListener("click", () => tell(root, "pd:card", { id: c.id }));
          li.append(b);
        } else li.append(text);
        laid.append(li);
      });
    }
    pager.replaceChildren(...(s.phase === "end" && many ? [pager.firstChild ?? make("div")] : []));
    if (s.phase === "end" && many)
      window.Paradise?.pages?.(pager.firstChild, {
        page,
        total: n,
        size: perPage,
        noun: w("packNoun"),
        go: (to) => {
          page = to;
          draw();
        },
      });
  };
  const nextPack = () => {
    s = { phase: "sealed", at: 0, up: false };
    index += 1;
    page = 1;
    draw();
  };
  const again = () => {
    index = 0;
    round += 1;
    page = 1;
    s = { phase: "sealed", at: 0, up: false };
    tell(root, "pd:finish");
    draw();
  };
  skip.addEventListener("click", () => go("skip"));
  // The closed hand lies over everything. On a card it would be handed down to all that is in it and cost a frame.
  const free = () => (hand.style.pointerEvents = "none");
  root.addEventListener(
    "pointerdown",
    (e) => up(e, "[data-slot=pack],[data-slot=pack-card]") && (hand.style.pointerEvents = "auto"),
    true,
  );
  root.addEventListener("pointerup", free, true);
  root.addEventListener("pointercancel", free, true);
  root.addEventListener("dragstart", (e) => e.preventDefault());
  const resize = () => {
    const width = root.clientWidth;
    if (!width || (sizes && width === W)) return;
    W = width;
    // Another size: everything is made anew.
    for (const one of wraps.values()) one.remove();
    for (const one of decks.values()) one.remove();
    wraps = new Map();
    decks = new Map();
    draw();
  };
  resize();
  new ResizeObserver(resize).observe(root);
});
