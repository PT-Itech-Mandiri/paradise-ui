// cards.js: card fan, card stack, card inspector, swipe deck, tilt card, tactile card, tear ticket, paper tray, stamp pad
// and medal reveal.
// @lib glyphs confetti
Object.assign(words, {
  cardOf: (at, n) => `${at} of ${n}`,
  noCards: "No cards",
  pileLabel: (label, at, name) => `${label}, card ${at}, ${name}. Arrow keys go through the pile.`,
  cardFront: "Its front",
  cardBack: "Its back",
  deckTop: (name, at, left, right) => `${name}, ${at}. Left arrow: ${left}. Right arrow: ${right}.`,
  allDecided: "All decided",
  isBack: (name) => `${name} is back. `,
  trayCount: (n, max, size) => `${n} of ${max}, ${size}`,
  trayAdded: (good, left) => `${good} added${left ? `, ${left} not taken` : ""}`,
  trayOut: (name) => `${name} taken out`,
  takeOut: (name) => `Take out ${name}`,
});
api.celebrate = (from, options) => confetti(from, options);

// ---- Shared
const num = (el, name, or) => {
  const n = Number.parseFloat(el.dataset[name]);
  return Number.isNaN(n) ? or : n;
};
const mod = (a, n) => ((a % n) + n) % n;
const px = (n) => `${n}px`;
/** Runs `run` with the width of `el` now and whenever it changes. */
const sized = (el, run) => {
  let was = -1;
  const go = () => {
    const w = el.offsetWidth;
    if (w === was) return;
    was = w;
    run(w || 640);
  };
  go();
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(go).observe(el);
};
/** Runs `run` once, when `much` of the element is in sight. */
const seen = (el, much, run) => {
  if (typeof IntersectionObserver === "undefined") return run();
  const o = new IntersectionObserver(
    ([x]) => {
      if (!x?.isIntersecting) return;
      o.disconnect();
      run();
    },
    { threshold: much },
  );
  o.observe(el);
};
/** A time of the style such as `calc(180ms * 1)`, in milliseconds. */
const ms = (el, name) =>
  (value(el, name).match(/[\d.]+(ms|s)?/g) ?? [0]).reduce(
    (n, v) => n * Number.parseFloat(v) * (/[\d.]s$/.test(v) ? 1000 : 1),
    1,
  );
const glide = (el, frames, time = "--m-box") => {
  const duration = ms(el, time);
  if (!duration || calm()) return;
  el.animate(frames, { duration, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" });
};
/** A tap or a pull that the browser took over is neither. */
const cancelled = (e) => e.type === "pointercancel";

// ---- Card fan
const fanStep = (n, room, card) => {
  if (n < 2) return 0;
  const free = room - card.h * 0.32 - card.w * 2;
  return Math.max(8, Math.min(card.w * 0.6, n > 2 ? free / (n - 2) : card.w * 0.6));
};
const fanPlaces = (n, room, card, up = null, chosen = null) => {
  const s0 = fanStep(n, room, card);
  const each = n > 1 ? Math.min(6.5, 34 / (n - 1)) : 0;
  const round = each ? s0 / ((each * Math.PI) / 180) : 0;
  const apart = up !== null && up < n - 1 ? (card.w * 1.05 - s0) / 2 : 0;
  return Array.from({ length: n }, (_, i) => {
    const s = i - (n - 1) / 2;
    const turn = s * each;
    const y = round * (1 - Math.cos((turn * Math.PI) / 180));
    const x = s * s0 + (up === null ? 0 : i > up ? apart : -apart);
    if (i === up) return { x, y: y - card.h * 0.17, turn: turn * 0.12, scale: 1.05 };
    return {
      x,
      y: y - (i === chosen ? card.h * 0.11 : 0),
      turn: turn + (up === null ? 0 : (i > up ? 1.6 : -1) / Math.abs(i - up)),
      scale: 1,
    };
  });
};
const fanAt = (n, room, card, x) => {
  const s = fanStep(n, room, card);
  const first = -((n - 1) / 2) * s - card.w / 2;
  if (!n || x < first - 14 || x > -first + 14) return null;
  return Math.max(0, Math.min(n - 1, Math.floor((x - first) / Math.max(1, s))));
};
const FAN = { stiffness: 340, damping: 31 };
const DEAL = { stiffness: 170, damping: 22 };
part(".pd-fan", (root) => {
  const cards = [...root.querySelectorAll(".pd-fan-card")];
  const radios = cards.map((c) => c.querySelector("input"));
  const options = cards.map((c) => c.querySelector(".pd-fan-at"));
  const ratio = num(root, "ratio", 5 / 7);
  const size = num(root, "size", 168);
  const n = cards.length;
  const id = idOf(root);
  let room = 640;
  let card = { w: 0, h: 0 };
  let up = null;
  let sight = false;
  let was = false;
  const timers = [];
  const motions = [];
  const chosen = () => radios.findIndex((r) => r.checked);
  const spread = () => sight && !root.hasAttribute("data-gathered");
  const pile = (i) => {
    const key = cards[i].dataset.id;
    return { x: askew(key) * 3, y: (n - i) * -0.7, turn: askew(key, 1) * 3.4, scale: 1 };
  };
  const places = () => {
    const at = chosen();
    const lift = spread() && up !== null && up < n ? up : null;
    return spread()
      ? fanPlaces(n, room, card, lift, at < 0 ? null : at)
      : cards.map((_, i) => pile(i));
  };
  const draw = () => {
    const lift = spread() && up !== null && up < n ? up : null;
    const all = places();
    const dealt = was !== spread();
    was = spread();
    cards.forEach((el, i) => {
      el.toggleAttribute("data-up", i === lift);
      el.toggleAttribute("data-chosen", radios[i].checked);
      put(options[i], "aria-selected", radios[i].checked);
      clearTimeout(timers[i]);
      const go = () => motions[i].to(all[i], { set: dealt ? DEAL : FAN });
      // One after the other when the hand is dealt or gathered, all at once in between.
      if (!dealt || !i || calm()) go();
      else timers[i] = setTimeout(go, i * 26);
    });
    if (up === null || !cards[up]) root.removeAttribute("aria-activedescendant");
    else put(root, "aria-activedescendant", options[up].id);
    if (dealt) tell(root, "pd:moment", spread() ? "deal" : "gather");
  };
  const measure = (width) => {
    room = width;
    const w = Math.round(Math.min(size, room * 0.3));
    card = { w, h: Math.round(w / ratio) };
    const drop = fanPlaces(n, room, card)[0]?.y ?? 0;
    const top = card.h * 0.17 + card.h * 0.03 + 6;
    root.style.height = px(Math.ceil(top + card.h + Math.max(drop, 0) + card.h * 0.06 + 12));
    for (const el of cards)
      Object.assign(el.style, {
        width: px(card.w),
        height: px(card.h),
        marginLeft: px(-card.w / 2),
        top: px(top),
      });
  };
  const raise = (i) => {
    if (i === up) return;
    up = i;
    draw();
    if (i !== null) tell(root, "pd:moment", "lift");
  };
  const take = (i) => {
    const radio = i === null ? null : radios[i];
    if (!radio || radio.disabled || root.hasAttribute("data-gathered")) return;
    radio.checked = !radio.checked;
    radio.dispatchEvent(new Event("input", { bubbles: true }));
    radio.dispatchEvent(new Event("change", { bubbles: true }));
    draw();
    tell(root, "pd:change", radio.checked ? radio.value : null);
    tell(root, "pd:moment", "choose");
  };
  const under = (e) => {
    const r = root.getBoundingClientRect();
    return spread() ? fanAt(n, room, card, e.clientX - r.left - r.width / 2) : null;
  };
  root.setAttribute("data-ready", "");
  root.setAttribute("role", "listbox");
  put(root, "aria-orientation", "horizontal");
  root.tabIndex = 0;
  cards.forEach((el, i) => {
    // The option lies empty over the card, so that only its name is read and not what is printed on it.
    const option = options[i];
    option.id ||= `${id}-${el.dataset.id}`;
    option.removeAttribute("aria-hidden");
    option.setAttribute("role", "option");
    option.setAttribute("aria-label", el.dataset.name);
    if (radios[i].disabled) option.setAttribute("aria-disabled", "true");
    radios[i].hidden = true;
    el.querySelector(".pd-fan-face").setAttribute("aria-hidden", "true");
  });
  sized(root, (width) => {
    measure(width);
    if (!motions.length)
      for (const [i, el] of cards.entries()) {
        const m = new Springs(pile(i), FAN, (at) => {
          el.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) rotate(${at.turn.toFixed(3)}deg) scale(${at.scale.toFixed(4)})`;
        });
        motions.push(m);
        m.draw();
      }
    draw();
  });
  // The hand waits until somebody sees it.
  seen(root, 0.35, () => {
    sight = true;
    draw();
  });
  new MutationObserver(draw).observe(root, { attributeFilter: ["data-gathered"] });
  root.closest("form")?.addEventListener("reset", () => setTimeout(draw));
  root.addEventListener("focus", () => {
    if (root.matches(":focus-visible")) raise(up ?? Math.max(0, chosen()));
  });
  root.addEventListener("blur", () => raise(null));
  root.addEventListener("keydown", (e) => {
    const now = up ?? Math.max(0, chosen());
    const to = {
      ArrowRight: now + 1,
      ArrowDown: now + 1,
      ArrowLeft: now - 1,
      ArrowUp: now - 1,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (to !== undefined) raise(up === null ? now : Math.max(0, Math.min(n - 1, to)));
    else if (e.key === "Enter" || e.key === " ") take(now);
    else return;
    e.preventDefault();
  });
  let down = null;
  root.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    down = { x: e.clientX, y: e.clientY };
    raise(under(e));
  });
  root.addEventListener("pointermove", (e) => raise(under(e)));
  root.addEventListener("pointerup", (e) => {
    const d = down;
    down = null;
    // A finger that slid along was only looking.
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) take(under(e));
  });
  root.addEventListener("pointercancel", () => (down = null));
  root.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && raise(null));
  // A label would choose by itself; the hand has done that already.
  root.addEventListener("click", (e) => e.preventDefault());
});

// ---- Card stack
const LIE = { stiffness: 210, damping: 24 };
const OUT = { stiffness: 230, damping: 25 };
const HAND = { stiffness: 700, damping: 48 };
/** How far to the side a card has to be, in widths, before it can go under the pile or come out on top of it. */
const CLEAR = 1.12;
part(".pd-card-stack", (root) => {
  const pileEl = root.querySelector(".pd-card-stack-pile");
  const els = [...root.querySelectorAll(".pd-card-stack-card")];
  const [before, next] = root.querySelectorAll(".pd-card-stack-bar button");
  const name = root.querySelector(".pd-card-stack-name");
  const count = root.querySelector(".pd-card-stack-count");
  const n = els.length;
  const ratio = num(root, "ratio", 5 / 7);
  const size = num(root, "size", 248);
  const label = root.getAttribute("aria-label") ?? "";
  // Counts on and on, so that a card knows whether it went under the pile or came out of it.
  let on = num(root, "index", 0);
  let side = -1;
  let w = 0;
  const state = els.map((el, i) => ({ el, i, deep: mod(i - on, n), lies: 0, away: false }));
  for (const s of state) s.lies = on + s.deep;
  const place = (s) => {
    const key = s.el.dataset.id;
    return {
      x: s.deep ? askew(key) * w * 0.018 : 0,
      y: s.deep ? askew(key, 1) * w * 0.016 : 0,
      turn: s.deep ? askew(key, 2) * 3.4 : askew(key, 2) * 0.5,
    };
  };
  const settle = (s) => {
    const m = s.m;
    s.away = s.lies !== on + s.deep;
    if (s.away && calm()) {
      s.away = false;
      s.lies = on + s.deep;
      s.el.style.zIndex = -s.lies;
    }
    if (!s.away) return m.to(place(s), { set: LIE });
    // Out on the side it was thrown to, a little further than it has to go.
    const to = m.at.x && Math.abs(m.at.x) > w * 0.12 ? Math.sign(m.at.x) : side;
    m.to({ x: to * w * (CLEAR + 0.12), y: m.at.y * 0.6 - w * 0.03, turn: to * 5 }, { set: OUT });
  };
  const draw = () => {
    for (const s of state) {
      s.deep = mod(s.i - on, n);
      const here = !(s.deep > 5 && s.deep < n - 6);
      s.el.style.display = here ? "" : "none";
      s.el.dataset.deep = s.deep;
      s.el.inert = s.deep !== 0;
      if (s.deep) s.el.setAttribute("aria-hidden", "true");
      else s.el.removeAttribute("aria-hidden");
      if (s.m) settle(s);
    }
    const top = state.find((s) => s.deep === 0)?.el;
    const of = top ? words.cardOf(mod(on, n) + 1, n) : words.noCards;
    say(name, top?.dataset.name ?? "");
    say(count, of);
    if (top) put(pileEl, "aria-label", words.pileLabel(label, of, top.dataset.name));
    before.disabled = next.disabled = n < 2;
  };
  const go = (by, to = -1) => {
    if (n < 2 || !by) return;
    side = to;
    on += by;
    draw();
    root.dataset.index = mod(on, n);
    tell(root, "pd:change", mod(on, n));
  };
  root.setAttribute("data-ready", "");
  pileEl.tabIndex = 0;
  pileEl.setAttribute("role", "group");
  sized(root, (width) => {
    w = Math.round(Math.min(size, width * 0.56));
    Object.assign(pileEl.style, { width: px(w), height: px(Math.round(w / ratio)) });
    for (const s of state) {
      if (s.m) continue;
      s.el.style.zIndex = -s.lies;
      s.m = new Springs(place(s), LIE, (at) => {
        if (s.away && Math.abs(at.x) >= w * CLEAR) {
          s.away = false;
          s.lies = on + s.deep;
          s.el.style.zIndex = -s.lies;
          tell(root, "pd:moment", "under");
          s.m.to(place(s), { set: LIE, rest: () => tell(root, "pd:moment", "land") });
        }
        s.el.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) rotate(${at.turn.toFixed(3)}deg)`;
      });
      s.m.draw();
      drag(s.el, {
        disabled: () => s.deep !== 0,
        start: () => {
          tell(root, "pd:moment", "lift");
        },
        move: (d) => {
          if (calm() || !d.moved) return;
          s.m.to({ x: d.dx, y: d.dy * 0.7, turn: (d.dx / w) * 11 }, { set: HAND });
        },
        end: (d, e) => {
          if (!d.moved) return cancelled(e) ? undefined : go(1);
          const far = d.dx + d.vx * 0.16;
          if (Math.abs(far) > w * 0.4) go(1, far > 0 ? 1 : -1);
          else s.m.to(place(s), { set: LIE });
        },
      });
    }
    draw();
  });
  // Put another number in data-index, and it goes round to that card the shortest way.
  new MutationObserver(() => {
    const to = num(root, "index", 0);
    const off = mod(to - on, n);
    if (off) go(off > n / 2 ? off - n : off);
  }).observe(root, { attributeFilter: ["data-index"] });
  before.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  pileEl.addEventListener("keydown", (e) => {
    const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(by);
  });
});

// ---- Card inspector
const FLY = { stiffness: 150, damping: 21 };
const ROUND = { stiffness: 95, damping: 13 };
const TURN = { stiffness: 620, damping: 44 };
const sideAt = (turn) => Math.abs(Math.round(turn / 180)) % 2;
part(".pd-inspector", (root) => {
  const pick = root.querySelector(".pd-inspector-pick");
  const lying = root.querySelector(".pd-inspector-lying");
  const dialog = root.querySelector(".pd-inspector-stage");
  const body = dialog.querySelector(".pd-inspector-body");
  const card = dialog.querySelector(".pd-inspector-card");
  const shadow = dialog.querySelector(".pd-inspector-shadow");
  const faces = [...dialog.querySelectorAll(".pd-inspector-face")];
  const darks = faces.map((f) => f.querySelector(".pd-inspector-dark"));
  const live = dialog.querySelector(".pd-inspector-side");
  const size = num(root, "size", 400);
  let phase = "home";
  let side = 0;
  const m = new Springs({ x: 0, y: 0, scale: 1, turn: 0, lean: 0 }, FLY, (at) => {
    body.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) scale(${at.scale.toFixed(4)})`;
    card.style.transform = `rotateX(${at.lean.toFixed(2)}deg) rotateY(${at.turn.toFixed(2)}deg)`;
    const over = Math.sin((at.turn * Math.PI) / 180);
    // What it throws gets narrow as the card stands on its edge.
    shadow.style.transform = `translate3d(0,22px,0) scale(${Math.max(0.1, Math.sqrt(1 - over * over)).toFixed(4)},0.97)`;
    // Light comes from the front: a side that turns away gets darker.
    for (const d of darks) d.style.opacity = (over * over * 0.5).toFixed(3);
  });
  const show = () => {
    faces.forEach((f, i) => {
      f.inert = side !== i;
      put(f, "aria-hidden", side !== i);
    });
    say(live, phase === "out" ? (side ? words.cardBack : words.cardFront) : "");
  };
  const placeOf = (el) => {
    const r = el.getBoundingClientRect();
    const box = body.offsetParent?.getBoundingClientRect();
    if (!body.offsetWidth || !box) return { x: 0, y: 0, scale: 0.6 };
    return {
      x: r.left + r.width / 2 - box.left - (body.offsetLeft + body.offsetWidth / 2),
      y: r.top + r.height / 2 - box.top - (body.offsetTop + body.offsetHeight / 2),
      scale: r.width / body.offsetWidth,
    };
  };
  const setPhase = (to) => {
    phase = to;
    root.toggleAttribute("data-away", to !== "home");
    dialog.toggleAttribute("data-back", to === "back");
  };
  const take = () => {
    if (phase === "out") return;
    const fresh = phase === "home";
    const from = fresh ? placeOf : null;
    if (fresh) side = 0;
    if (!dialog.open) dialog.showModal();
    setPhase("out");
    show();
    tell(root, "pd:change", true);
    tell(root, "pd:moment", "pick");
    // Taken up again on its way home it goes on from where it is.
    if (fresh && from) m.to({ ...from(lying), turn: 0, lean: 0 }, { now: true });
    m.to({ x: 0, y: 0, scale: 1, turn: 0, lean: 0 }, { set: FLY, kick: { turn: -150, lean: 90 } });
  };
  const home = () => {
    if (phase === "home") return;
    m.stop();
    setPhase("home");
    if (dialog.open) dialog.close();
    pick.focus({ preventScroll: true });
    tell(root, "pd:change", false);
  };
  /** The way home is short the other way round when its back is up. */
  const putBack = () => {
    if (phase !== "out") return;
    setPhase("back");
    side = 0;
    show();
    tell(root, "pd:moment", "put");
    m.to(
      { ...placeOf(lying), lean: 0, turn: Math.round(m.at.turn / 360) * 360 },
      { set: { stiffness: 190, damping: 27 }, rest: home },
    );
  };
  const face = (turn) => {
    const next = sideAt(turn);
    if (next !== side) tell(root, "pd:moment", "turn");
    side = next;
    show();
    m.to({ turn, lean: 0 }, { set: ROUND });
  };
  const turnOver = (dir = 1) => face((Math.round(m.goal.turn / 180) + dir) * 180);
  root.setAttribute("data-ready", "");
  pick.addEventListener("click", (e) => {
    e.preventDefault();
    take();
  });
  dialog.querySelector(".pd-inspector-turn").addEventListener("click", () => turnOver());
  dialog.querySelector(".pd-inspector-put").addEventListener("click", (e) => {
    e.preventDefault();
    putBack();
  });
  dialog.addEventListener("click", (e) => e.target === dialog && putBack());
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      return putBack();
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    turnOver(e.key === "ArrowRight" ? 1 : -1);
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    putBack();
  });
  dialog.addEventListener("close", home);
  let from = 0;
  let caught = false;
  drag(body, {
    start: () => {
      caught = phase !== "out";
      if (caught) take();
      from = m.at.turn;
    },
    move: (d) => {
      if (calm() || !d.moved) return;
      const w = body.offsetWidth || size;
      // Half the width turns it as far as it goes in a real hand.
      m.to(
        {
          turn: from + (d.dx / w) * 190,
          lean: Math.max(-24, Math.min(24, (-d.dy / w) * 60)),
        },
        { set: TURN },
      );
    },
    end: (d, e) => {
      // A tap turns it, but one that catches it on its way home only keeps it here.
      if (!d.moved) return caught || cancelled(e) ? undefined : turnOver();
      if (calm()) return Math.abs(d.dx) > 40 ? turnOver(d.dx > 0 ? 1 : -1) : undefined;
      // Where a card that is let go comes to rest: the nearer side, or the next one when it was thrown round.
      face(
        Math.round((m.at.turn + Math.max(-540, Math.min(540, m.speed.turn * 0.24))) / 180) * 180,
      );
    },
  });
});

// ---- Swipe deck
const thrown = (x, speed, w) => {
  const far = x + speed * 0.18;
  // Thrown back towards the middle it stays, however far out it was.
  if (Math.abs(far) < w * 0.42 || (x && Math.sign(far) !== Math.sign(x))) return null;
  return far > 0 ? "right" : "left";
};
const DECK_LIE = { stiffness: 240, damping: 24 };
const DECK_AWAY = { stiffness: 110, damping: 20 };
const DECK_HAND = { stiffness: 800, damping: 52 };
part(".pd-deck", (root) => {
  const pileEl = root.querySelector(".pd-deck-pile");
  const end = root.querySelector(".pd-deck-end");
  const els = [...root.querySelectorAll(".pd-deck-card")];
  const [passBtn, undoBtn, keepBtn] = root.querySelectorAll(".pd-deck-bar button");
  const said = root.querySelector(".pd-deck-said");
  const ratio = num(root, "ratio", 5 / 7);
  const size = num(root, "size", 248);
  const left = root.dataset.left;
  const right = root.dataset.right;
  const n = els.length;
  let choices = [];
  let back = null;
  let w = 0;
  const state = els.map((el) => ({ el, low: 1, only: null, side: undefined, deep: 0 }));
  const place = (s) => {
    const out = s.side === "left" ? -1 : 1;
    const { deep } = s;
    return s.side
      ? { x: out * w * 2.1, y: w * 0.24, turn: out * 24, scale: 1, there: 1 }
      : {
          x: 0,
          y: deep * 7,
          turn: deep ? askew(s.el.dataset.id) * 1.6 : 0,
          scale: 1 - deep * 0.035,
          there: deep > 2 ? 0 : 1,
        };
  };
  const draw = (settle = true) => {
    const at = choices.length;
    state.forEach((s, i) => {
      const deep = i - at;
      // Two that were thrown are kept in the air, three lie ready.
      const here = deep >= -3 && deep <= 3;
      s.deep = deep;
      s.side = i < at ? choices[i].side : undefined;
      if (s.side) s.only = s.side;
      const was = s.el.style.display !== "none";
      s.el.style.display = here ? "" : "none";
      s.el.style.zIndex = 20 - deep;
      s.el.dataset.deep = deep;
      s.el.inert = deep !== 0;
      if (deep) s.el.setAttribute("aria-hidden", "true");
      else s.el.removeAttribute("aria-hidden");
      if (!s.m || !settle) return;
      const to = place(s);
      to.turn *= s.side ? s.low : 1;
      s.m.to(to, { set: s.side ? DECK_AWAY : DECK_LIE, now: !here || !was });
    });
    const top = els[at];
    const last = choices.at(-1);
    const done = !top;
    end.toggleAttribute("data-end", done);
    end.inert = !done;
    put(end, "aria-hidden", !done);
    for (const el of end.querySelectorAll("[data-pd-count]")) {
      const which = el.dataset.pdCount;
      say(
        el,
        String(which === "all" ? choices.length : choices.filter((c) => c.side === which).length),
      );
    }
    const of = words.cardOf(at + 1, n);
    put(
      pileEl,
      "aria-label",
      top ? words.deckTop(top.dataset.name, of, left, right) : words.allDecided,
    );
    passBtn.disabled = keepBtn.disabled = !top;
    undoBtn.disabled = !at;
    const lastName = last && els[at - 1]?.dataset.name;
    const before = back
      ? words.isBack(back)
      : last
        ? `${lastName}: ${last.side === "left" ? left : right}. `
        : "";
    say(said, before + (top ? of : words.allDecided));
    const name = root.dataset.name;
    if (name) {
      root.querySelectorAll("input[data-pd-choice]").forEach((x) => x.remove());
      for (const c of choices) {
        const input = make("input");
        Object.assign(input, { type: "hidden", name: `${name}[${c.id}]`, value: c.side });
        input.setAttribute("data-pd-choice", "");
        root.append(input);
      }
    }
  };
  const decide = (side) => {
    const top = els[choices.length];
    if (!top) return;
    const choice = { id: top.dataset.id, side };
    choices = [...choices, choice];
    back = null;
    draw();
    tell(root, "pd:decide", choice);
    tell(root, "pd:change", choices);
  };
  const undo = () => {
    const last = choices.at(-1);
    if (!last) return;
    choices = choices.slice(0, -1);
    back = els[choices.length]?.dataset.name ?? null;
    draw();
    tell(root, "pd:undo", last);
    tell(root, "pd:change", choices);
  };
  root.setAttribute("data-ready", "");
  pileEl.tabIndex = 0;
  pileEl.setAttribute("role", "group");
  sized(root, (width) => {
    w = Math.round(Math.min(size, width * 0.66));
    Object.assign(pileEl.style, { width: px(w), height: px(Math.round(w / ratio)) });
    draw(false);
    for (const s of state) {
      if (s.m) {
        s.m.to(place(s), { set: s.side ? DECK_AWAY : DECK_LIE });
        continue;
      }
      const marks = { left: null, right: null };
      for (const x of s.el.querySelectorAll(".pd-deck-mark")) marks[x.dataset.side] = x;
      s.m = new Springs(place(s), DECK_LIE, (at) => {
        s.el.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) rotate(${at.turn.toFixed(3)}deg) scale(${at.scale.toFixed(4)})`;
        // It stays whole as long as it is over the others, and is gone before it stops.
        const far = 1 - (Math.abs(at.x) / w - 1.3) / 0.6;
        s.el.style.opacity = Math.max(0, Math.min(1, at.there, far)).toFixed(3);
        // The word is printed on the card as it goes, and is clear before the point where it would stay gone.
        const much = at.x / (w * 0.36);
        for (const [name, k] of [
          ["left", -1],
          ["right", 1],
        ]) {
          const may = !s.only || s.only === name;
          marks[name].style.opacity = (may ? Math.max(0, Math.min(1, much * k)) : 0).toFixed(3);
        }
      });
      s.m.draw();
      drag(s.el, {
        disabled: () => s.deep !== 0,
        move: (d) => {
          if (calm() || !d.moved) return;
          s.only = null;
          s.low = d.y - d.dy > 0 ? -1 : 1;
          s.m.to({ x: d.dx, y: d.dy * 0.6, turn: (d.dx / w) * 13 * s.low }, { set: DECK_HAND });
        },
        end: (d, e) => {
          if (!d.moved) return;
          s.only = d.dx < 0 ? "left" : "right";
          const to = cancelled(e) ? null : thrown(d.dx, d.vx, w);
          if (to) decide(to);
          else s.m.to(place(s), { set: DECK_LIE });
        },
      });
    }
  });
  passBtn.addEventListener("click", () => decide("left"));
  keepBtn.addEventListener("click", () => decide("right"));
  undoBtn.addEventListener("click", undo);
  pileEl.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") decide("left");
    else if (e.key === "ArrowRight") decide("right");
    else if (e.key === "Backspace") undo();
    else return;
    e.preventDefault();
  });
});

// ---- Tilt card
const HEAVY = { stiffness: 260, damping: 24 };
const FREE = { stiffness: 120, damping: 11 };
part(".pd-tilt", (area) => {
  if (area.hasAttribute("data-disabled")) return;
  const card = area.querySelector(":scope > .pd-tilt-body");
  const edge = card.querySelector(":scope > .pd-tilt-edge");
  const shadow = area.querySelector(":scope > .pd-tilt-shadow");
  const max = num(area, "max", 11);
  const grow = num(area, "scale", 1.03);
  let frame = 0;
  let box = null;
  let touched = false;
  const draw = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      const [x, y, lift] = [sx.at, sy.at, sl.at];
      card.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(3)}deg) rotateY(${(x * max).toFixed(3)}deg) scale(${(1 + (grow - 1) * lift).toFixed(4)})`;
      const turn = Math.sin((max * Math.PI) / 180);
      for (const el of area.querySelectorAll(".pd-tilt-layer")) {
        const depth = num(el, "depth", 40);
        const by = depth * turn;
        el.style.transform = `translate3d(${(x * by).toFixed(2)}px,${(y * by).toFixed(2)}px,0) scale(${(1 + (Math.max(0, depth) / 1400) * lift).toFixed(4)})`;
      }
      // The edge shows on the side that comes up; the shadow goes the other way and further off.
      edge.style.transform = `translate3d(${(x * 3.2).toFixed(2)}px,${(y * 3.2 + 1.5).toFixed(2)}px,0)`;
      shadow.style.transform = `translate3d(${(-x * 11).toFixed(2)}px,${(6 - y * 9 + lift * 8).toFixed(2)}px,0) scale(${(0.96 + lift * 0.02).toFixed(3)})`;
      shadow.style.opacity = (0.5 + lift * 0.5).toFixed(3);
      tell(area, "pd:tilt", { x, y, lift });
    });
  };
  const sx = new Spring(0, HEAVY, draw);
  const sy = new Spring(0, HEAVY, draw);
  const sl = new Spring(0, HEAVY, draw);
  const to = (x, y, lift, set = HEAVY) => {
    sx.to(x, { set });
    sy.to(y, { set });
    sl.to(lift, { set });
  };
  const at = (e) => {
    if (calm()) return;
    // Measured once, while it lies flat.
    box ??= area.getBoundingClientRect();
    const half = (v) => Math.max(-1, Math.min(1, v * 2 - 1));
    // A finger or a button presses harder.
    const hard = e.buttons ? 1.25 : 1;
    to(
      half((e.clientX - box.left) / box.width) * hard,
      half((e.clientY - box.top) / box.height) * hard,
      e.buttons ? 0.55 : 1,
    );
  };
  const leave = () => {
    touched = false;
    box = null;
    to(0, 0, 0, FREE);
  };
  area.addEventListener("pointerenter", () => (box = null));
  area.addEventListener("pointermove", at);
  area.addEventListener("pointerdown", (e) => {
    touched = true;
    if (e.pointerType !== "mouse") box = null;
    at(e);
  });
  area.addEventListener("pointerup", (e) => (e.pointerType === "mouse" ? at(e) : leave()));
  area.addEventListener("pointerleave", leave);
  area.addEventListener("pointercancel", leave);
  addEventListener("scroll", () => (box = null), { passive: true, capture: true });
  // The way it was held at first is flat, and slowly follows how it is held now.
  let rest = null;
  const turned = (e) => {
    if (touched || calm() || e.beta === null || e.gamma === null) return;
    const [g, b] = [e.gamma, e.beta];
    rest ??= [g, b];
    rest = [rest[0] + (g - rest[0]) * 0.012, rest[1] + (b - rest[1]) * 0.012];
    const half = (v) => Math.max(-1, Math.min(1, v / 20));
    to(half(g - rest[0]), half(b - rest[1]), 0.3);
  };
  const Orientation =
    typeof DeviceOrientationEvent === "undefined" ? undefined : DeviceOrientationEvent;
  if (!area.hasAttribute("data-lean") || !matchMedia("(pointer: coarse)").matches) return;
  if (!Orientation?.requestPermission) addEventListener("deviceorientation", turned);
  else
    area.addEventListener(
      "pointerup",
      () =>
        Orientation.requestPermission().then(
          (answer) => answer === "granted" && addEventListener("deviceorientation", turned),
          () => undefined,
        ),
      { once: true },
    );
});

// ---- Tactile card
part(".pd-tactile", (el) => {
  const face = el.querySelector(":scope > .pd-tactile-face");
  const state = { rx: 0, ry: 0, press: 0 };
  const render = () => {
    face.style.transform = `perspective(900px) rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) translate3d(0, ${(state.press * 5).toFixed(2)}px, 0)`;
  };
  const spring = (key, set) =>
    new Spring(0, set, (v) => {
      state[key] = v;
      render();
    });
  const rx = spring("rx", SPRINGS.follow);
  const ry = spring("ry", SPRINGS.follow);
  const press = spring("press", SPRINGS.press);
  const interactive = () => el.getAttribute("role") === "button";
  const disabled = () => el.getAttribute("aria-disabled") === "true";
  const reset = () => {
    for (const s of [rx, ry, press]) s.to(0, { set: SPRINGS.pop });
  };
  const where = (e) => {
    const r = el.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
  };
  el.addEventListener("pointermove", (e) => {
    if (disabled() || calm() || e.pointerType === "touch") return;
    const [x, y] = where(e);
    rx.to(-y * 4, { set: SPRINGS.follow });
    ry.to(x * 4, { set: SPRINGS.follow });
  });
  el.addEventListener("pointerdown", (e) => {
    if (disabled() || !interactive() || e.button !== 0) return;
    // The corner under the finger goes down first.
    if (!calm()) {
      const [x, y] = where(e);
      rx.to(-y * 9, { set: SPRINGS.press });
      ry.to(x * 9, { set: SPRINGS.press });
    }
    press.to(1, { set: SPRINGS.press });
    feel("down");
  });
  el.addEventListener("pointerup", () => {
    reset();
    if (interactive() && !disabled()) feel("up");
  });
  el.addEventListener("pointerleave", reset);
  el.addEventListener("pointercancel", reset);
  el.addEventListener(
    "click",
    (e) => disabled() && (e.preventDefault(), e.stopImmediatePropagation()),
    true,
  );
  el.addEventListener("keydown", (e) => {
    if (!interactive() || disabled() || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    if (e.repeat) return;
    press.to(1, { set: SPRINGS.press });
    feel("down");
    el.click();
    setTimeout(() => press.to(0, { set: SPRINGS.pop }), 110);
  });
});

// ---- Tear ticket
const STUB = 76;
/** Torn paper: the same small teeth every time. */
const ragged = (seed) =>
  `polygon(${Array.from(
    { length: 41 },
    (_, i) => `${i * 2.5}% ${(((i * 37 + seed) % 7) / 7) * 4 + (i % 2) * 2.5}px`,
  ).join(",")}, 100% 100%, 0 100%)`;
part(".pd-ticket", (box) => {
  const stub = box.querySelector(".pd-ticket-stub");
  const paper = stub.querySelector(".pd-ticket-paper");
  const shade = stub.querySelector(".pd-ticket-shade");
  const status = box.querySelector("[role=status]");
  const done = box.querySelector(".pd-ticket-done");
  const after = num(box, "reset", 0);
  let torn = box.hasAttribute("data-torn");
  let crackle = 0;
  // 0 whole, 1 hanging by the last hole, and from 1 to 2 it falls.
  const rip = new Spring(torn ? 2 : 0, { stiffness: 300, damping: 30 }, (at) => {
    const r = Math.max(-0.03, Math.min(1, at));
    const f = Math.max(0, at - 1);
    stub.style.transform = `translate3d(${(f * 34).toFixed(2)}px, ${(r * 5 + f * f * 210).toFixed(2)}px, 0) rotate(${(r * 13 + f * 26).toFixed(2)}deg)`;
    stub.style.opacity = Math.max(0, 1 - Math.max(0, f - 0.35) * 1.9).toFixed(3);
    shade.style.opacity = Math.min(1, r * 1.4).toFixed(3);
    const n = Math.floor(r * 7);
    if (n > crackle && at < 1) feel("notch", { at: 0.75, loud: 0.45 });
    crackle = n;
  });
  const show = () => {
    box.toggleAttribute("data-torn", torn);
    stub.inert = torn;
    paper.style.clipPath = torn ? ragged(3) : "";
    say(status, torn ? done.textContent.trim() : "");
  };
  box.setAttribute("data-ready", "");
  show();
  rip.paint(rip.at, 0);
  stub.addEventListener("click", (e) => {
    if (torn || stub.disabled) return e.preventDefault();
    if (!tell(box, "pd:tear")) return e.preventDefault();
    torn = true;
    // After the click, so that a submit button still sends its form.
    setTimeout(show);
    feel("tear");
    rip.to(2, { set: { stiffness: 62, damping: 13 } });
    if (after <= 0) return;
    setTimeout(() => {
      torn = false;
      crackle = 0;
      show();
      rip.to(0, { now: true });
      glide(stub, [{ transform: `translateY(-${STUB}px)` }, { transform: "none" }]);
      feel("paper");
    }, after);
  });
  drag(stub, {
    disabled: () => torn,
    move: ({ dx, dy, moved }) =>
      moved &&
      rip.to(Math.max(0, Math.min(0.98, (dy + Math.abs(dx) * 0.4) / 74)), {
        set: { stiffness: 900, damping: 50 },
      }),
    end: ({ moved, vy }, e) => {
      if (!moved) return;
      if (!cancelled(e) && rip.target + vy * 0.00035 > 0.62) stub.click();
      else rip.to(0, { set: { stiffness: 260, damping: 27 } });
    },
  });
});

// ---- Paper tray
const weigh = (n) =>
  n < 1e6 ? `${Math.max(1, Math.round(n / 1000))} KB` : `${(n / 1e6).toFixed(1)} MB`;
/** Every sheet lies a little askew, always the same way for the same number. */
const lie = (i) => [((i * 37) % 11) - 5, (((i * 53) % 9) - 4) * 0.45];
let sheets = 0;
part(".pd-intray", (box) => {
  const drop = box.querySelector(".pd-intray-drop");
  const holder = box.querySelector(".pd-intray-sheets");
  const front = box.querySelector(".pd-intray-front");
  const meta = box.querySelector(".pd-intray-meta");
  const field = box.querySelector("input[type=file]");
  const none = box.querySelector(".pd-intray-none");
  const list = box.querySelector("ul");
  const status = box.querySelector("[role=status]");
  const max = num(box, "max", 10);
  const accept = field.getAttribute("accept");
  const hint = meta.textContent;
  const disabled = () => box.hasAttribute("data-disabled");
  /** In the order they came: { file, n }. */
  let files = [];
  const paper = new Map();
  const lean = new Spring(0, { stiffness: 420, damping: 20 }, (at) => {
    front.style.transform = `perspective(500px) rotateX(${(-at * 34).toFixed(2)}deg) translate3d(0, ${(at * 4).toFixed(2)}px, 0)`;
  });
  const fits = (f) =>
    !accept ||
    accept.split(",").some((raw) => {
      const a = raw.trim().toLowerCase();
      return a.startsWith(".")
        ? f.name.toLowerCase().endsWith(a)
        : a.endsWith("/*")
          ? f.type.startsWith(a.slice(0, -1))
          : f.type === a;
    });
  /** The field holds what the tray holds, so a form sends it. */
  const give = () => {
    if (typeof DataTransfer === "undefined") return;
    const all = new DataTransfer();
    for (const x of files) all.items.add(x.file);
    field.files = all.files;
  };
  const sheet = (x) => {
    const el = make("span", "pd-intray-sheet");
    const [dx, turn] = lie(x.n);
    const s = { el, out: false };
    const draw = () => {
      const up = Math.max(0, -s.fall.at);
      el.style.transform = `translate3d(${dx}px, ${(-up * 120 - s.pile.at * 3).toFixed(2)}px, 0) rotate(${(turn - up * 5).toFixed(2)}deg)`;
      el.style.opacity = Math.min(1, Math.max(0, (1 - up) * 3)).toFixed(3);
      if (s.out && up > 0.98) {
        el.remove();
        paper.delete(x);
      }
    };
    s.pile = new Spring(0, SPRINGS.follow, () => s.fall && draw());
    s.fall = new Spring(-1, { stiffness: 260, damping: 19 }, draw);
    const head = make("span", "pd-intray-sheet-head");
    const icon = make("span", "pd-icon");
    icon.dataset.icon = "file-text";
    head.append(icon, make("b", "", x.file.name));
    const lines = make("span", "pd-intray-lines");
    lines.append(make("i"), make("i"));
    s.words = [head, lines];
    holder.append(el);
    s.fall.paint(-1, 0);
    return s;
  };
  const draw = (moved = true) => {
    const shown = files.slice(-5);
    for (const x of shown) if (!paper.has(x)) paper.set(x, sheet(x));
    for (const [x, s] of paper) {
      const at = shown.indexOf(x);
      s.out = at < 0;
      s.el.dataset.sheet = s.out ? "out" : "";
      const top = at < 0 || at === shown.length - 1;
      if (top) s.el.append(...s.words);
      else s.el.replaceChildren();
      s.pile.to(at < 0 ? shown.length : at);
      s.fall.to(s.out ? -1 : 0, {
        set: s.out ? SPRINGS.follow : { stiffness: 260, damping: 19 },
      });
    }
    const text = files.length
      ? words.trayCount(files.length, max, weigh(files.reduce((n, x) => n + x.file.size, 0)))
      : hint;
    if (meta.textContent !== text) {
      meta.textContent = text;
      if (moved)
        glide(meta, [
          { opacity: 0, translate: "0 6px" },
          { opacity: 1, translate: "0" },
        ]);
    }
    none.hidden = files.length > 0;
    list.hidden = !files.length;
    box.toggleAttribute("data-full", files.length >= max);
    // The lines that stay go to their new places; a new one comes in.
    const old = new Map([...list.children].map((li) => [li.dataset.n, li]));
    const was = new Map([...old].map(([k, li]) => [k, li.offsetTop]));
    list.replaceChildren(
      ...files.map((x) => {
        const had = old.get(String(x.n));
        if (had) return had;
        const li = make("li");
        li.dataset.n = x.n;
        const button = make("button", "pd-intray-out pd-ring");
        button.type = "button";
        button.disabled = disabled();
        button.setAttribute("aria-label", words.takeOut(x.file.name));
        const icon = make("span", "pd-icon");
        icon.dataset.icon = "x";
        button.append(icon);
        button.addEventListener("click", () => take(x, button));
        li.append(
          make("span", "pd-intray-name", x.file.name),
          make("span", "pd-intray-size", weigh(x.file.size)),
          button,
        );
        return li;
      }),
    );
    for (const li of list.children) {
      const before = was.get(li.dataset.n);
      if (before === undefined)
        glide(li, [
          { opacity: 0, translate: "0 -6px" },
          { opacity: 1, translate: "0" },
        ]);
      else if (before !== li.offsetTop)
        glide(li, [{ translate: `0 ${before - li.offsetTop}px` }, { translate: "0" }]);
    }
  };
  const changed = () => {
    give();
    draw();
    tell(
      box,
      "pd:change",
      files.map((x) => x.file),
    );
  };
  const add = (more) => {
    const all = [...(more ?? [])];
    const good = all.filter(fits).slice(0, max - files.length);
    const left = all.length - good.length;
    if (good.length) {
      files = [...files, ...good.map((file) => ({ file, n: sheets++ }))];
      changed();
      feel("paper");
      lean.to(0, { kick: 9 });
    } else {
      give();
      if (all.length) feel("deny");
    }
    say(status, words.trayAdded(good.length, left));
  };
  const take = (x, button) => {
    // Who takes one out with the keys goes on with the next one.
    const all = [...list.querySelectorAll("button")];
    const i = all.indexOf(button);
    const next = document.activeElement === button ? (all[i + 1] ?? all[i - 1] ?? field) : null;
    files = files.filter((y) => y !== x);
    changed();
    // After the lines have moved: a line that is moved loses the focus.
    next?.focus({ preventScroll: true });
    say(status, words.trayOut(x.file.name));
    feel("paper", { at: 0.8 });
  };
  box.setAttribute("data-ready", "");
  let inside = 0;
  const over = (on) => {
    box.toggleAttribute("data-over", on);
    lean.to(on ? 1 : 0);
  };
  drop.addEventListener("dragenter", (e) => {
    e.preventDefault();
    inside += 1;
    if (disabled() || inside > 1) return;
    over(true);
    feel("up", { at: 0.3 });
  });
  drop.addEventListener("dragover", (e) => e.preventDefault());
  drop.addEventListener("dragleave", () => {
    inside = Math.max(0, inside - 1);
    if (!inside) over(false);
  });
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    inside = 0;
    over(false);
    if (!disabled()) add(e.dataTransfer.files);
  });
  // A full tray opens no window. It stays enabled, or a form would leave its files behind.
  field.addEventListener("click", (e) => files.length >= max && e.preventDefault());
  field.addEventListener("change", () => add(field.files));
  field.form?.addEventListener("reset", () =>
    setTimeout(() => {
      files = [];
      draw();
    }),
  );
});

// ---- Stamp pad
const CARRY = { stiffness: 340, damping: 30 };
const HIT = { stiffness: 1500, damping: 56 };
const RISE = { stiffness: 420, damping: 26 };
part(".pd-stamps", (box) => {
  const paper = box.querySelector(".pd-stamps-paper");
  const field = box.querySelector(".pd-stamps-field");
  const empty = box.querySelector(".pd-stamps-empty");
  const marks = [...box.querySelectorAll(".pd-stamps-mark")];
  const radios = [...box.querySelectorAll(".pd-stamp input")];
  const status = box.querySelector("[role=status]");
  const label = box.querySelector(".pd-stamps-label").textContent;
  const jolt = new Spring(0, { stiffness: 900, damping: 36 }, (at) => {
    paper.style.transform = `translate3d(0, ${(at * 3).toFixed(2)}px, 0) rotate(${(at * -0.25).toFixed(3)}deg)`;
  });
  const show = (v) => {
    for (const m of marks) m.toggleAttribute("hidden", m.dataset.value !== v);
    empty.toggleAttribute("data-marked", v !== null);
    const m = marks.find((x) => x.dataset.value === v);
    say(status, m ? `${label}: ${m.dataset.mark}` : "");
  };
  const checked = () => radios.find((r) => r.checked)?.value ?? null;
  box.setAttribute("data-ready", "");
  show(checked());
  radios.forEach((radio, i) => {
    const stamp = radio.closest(".pd-stamp");
    const body = stamp.querySelector(".pd-stamp-body");
    const shadow = stamp.querySelector(".pd-stamp-shadow");
    const way = { x: 0, y: 0, go: 0, up: 0, phase: "rest" };
    let wait = 0;
    const draw = () => {
      const { x, y, go, up } = way;
      body.style.transform = `translate3d(${(x * go).toFixed(2)}px, ${(y * go - up * 26).toFixed(2)}px, 0) rotate(${(-6 * go).toFixed(2)}deg)`;
      shadow.style.transform = `translate3d(${(x * go + up * 6).toFixed(2)}px, ${(y * go + up * 5).toFixed(2)}px, 0) scale(${(1 - up * 0.1).toFixed(3)})`;
      shadow.style.opacity = (1 - up * 0.45).toFixed(3);
      stamp.toggleAttribute("data-out", way.phase !== "rest" || go > 0.01);
    };
    const hit = () => {
      show(radio.value);
      feel("stamp");
      jolt.to(0, { kick: 46 });
    };
    const height = new Spring(0, RISE, (at) => {
      way.up = at;
      draw();
      if (way.phase === "hit" && at < 0.03) {
        way.phase = "rest";
        hit();
        wait = setTimeout(() => {
          height.to(0.8, { set: RISE });
          carry.to(0, { set: CARRY });
        }, 120);
      }
    });
    const carry = new Spring(0, CARRY, (at) => {
      way.go = at;
      draw();
      if (way.phase === "going" && at > 0.97) {
        way.phase = "hit";
        height.to(0, { set: HIT });
      } else if (way.phase === "rest" && at < 0.03 && height.target > 0 && carry.target === 0)
        height.to(0, { set: RISE });
    });
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      tell(box, "pd:change", radio.value);
      if (calm()) return hit();
      clearTimeout(wait);
      const a = stamp.getBoundingClientRect();
      const b = field.getBoundingClientRect();
      Object.assign(way, {
        x: b.left + b.width / 2 - a.left - a.width / 2,
        y: b.top + b.height / 2 - a.top - a.height + 18,
        phase: "going",
      });
      height.to(1, { set: RISE });
      carry.to(1, { set: CARRY });
    });
    stamp.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || radio.disabled || way.phase !== "rest" || carry.target) return;
      height.to(0.3, { set: RISE });
      feel("up", { at: 0.3, loud: 0.8 });
    });
    stamp.addEventListener(
      "pointerleave",
      () => way.phase === "rest" && !carry.target && height.to(0, { set: RISE }),
    );
    radio.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        radio.click();
        return;
      }
      // The arrows only go from stamp to stamp. A decision is made with Space or Enter.
      const to = {
        ArrowRight: i + 1,
        ArrowDown: i + 1,
        ArrowLeft: i - 1,
        ArrowUp: i - 1,
        Home: 0,
        End: radios.length - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      radios[Math.max(0, Math.min(radios.length - 1, to))].focus();
    });
  });
  box.closest("form")?.addEventListener("reset", () => setTimeout(() => show(checked())));
});

// ---- Medal reveal
const swing = (s, dt, hold) => {
  let { a, av, b, bv, y, yv } = s;
  const n = Math.max(1, Math.ceil(dt / 0.004));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    if (y < 0) yv += 15 * h;
    else yv += (-900 * y - 34 * yv) * h;
    const was = y;
    y += yv * h;
    if (was < 0 && y >= 0) bv += (a >= 0 ? 1 : -1) * yv * 0.6;
    if (hold === undefined) av += (-26 * Math.sin(a) - 1.5 * av) * h;
    else av += (420 * (hold - a) - 34 * av) * h;
    a += av * h;
    // The medal comes after the ribbon and is lighter on its ring than the ribbon on its hook.
    bv += (-120 * (b - a) - 5.5 * bv) * h;
    b += bv * h;
  }
  return { a, av, b, bv, y, yv };
};
const still = (s) =>
  Math.abs(s.a) + Math.abs(s.b) < 0.004 &&
  Math.abs(s.av) + Math.abs(s.bv) < 0.02 &&
  Math.abs(s.y) < 0.001;
const AT_REST = { a: 0, av: 0, b: 0, bv: 0, y: 0, yv: 0 };
part(".pd-medal", (figure) => {
  const hang = figure.querySelector(".pd-medal-hang");
  const band = figure.querySelector(".pd-medal-band");
  const disc = figure.querySelector(".pd-medal-disc");
  const size = num(figure, "size", 148);
  const long = Math.round(size * 1.15);
  let now = { a: 0.34, av: 0, b: -0.2, bv: 0, y: -1.05, yv: 0 };
  let frame = 0;
  let hold;
  let down = false;
  const deg = (r) => ((r * 180) / Math.PI).toFixed(3);
  const draw = () => {
    band.style.transform = `translate3d(0,${(now.y * (long + size)).toFixed(2)}px,0) rotate(${deg(now.a)}deg)`;
    disc.style.transform = `rotate(${deg(now.b - now.a)}deg)`;
  };
  const land = () => {
    down = true;
    figure.setAttribute("data-landed", "");
    tell(figure, "pd:land");
    if (figure.hasAttribute("data-confetti")) confetti(figure.parentElement ?? figure);
  };
  const go = () => {
    if (frame) return;
    let last = performance.now();
    const tick = (t) => {
      if (!figure.isConnected) return (frame = 0);
      const before = now.y;
      now = swing(now, Math.min((t - last) / 1000, 0.04), hold);
      last = t;
      if (!down && before < 0 && now.y >= 0) land();
      const rests = hold === undefined && still(now);
      if (rests) now = { ...AT_REST };
      draw();
      frame = rests ? 0 : requestAnimationFrame(tick);
      if (rests) tell(figure, "pd:rest");
    };
    frame = requestAnimationFrame(tick);
  };
  figure.setAttribute("data-ready", "");
  // It hangs above the edge until it is let go.
  draw();
  seen(figure, 0.3, () => {
    if (calm()) {
      now = { ...AT_REST };
      draw();
      land();
      tell(figure, "pd:rest");
      return;
    }
    go();
  });
  drag(hang, {
    move: (d) => {
      if (calm() || now.y < -0.01) return;
      hold = Math.max(-1.1, Math.min(1.1, -d.dx / (long + size / 2)));
      go();
    },
    end: (d, e) => {
      hold = undefined;
      if (calm()) return;
      // A tap knocks it.
      if (!d.moved && !cancelled(e)) now.av += d.x > 0 ? 2.4 : -2.4;
      go();
    },
  });
});
