// media.js: carousel, gallery, lightbox, file preview, image compare, code block and diff view.
Object.assign(words, {
  carousel: "carousel",
  slide: "slide",
  slideOf: (n, of) => `${n} of ${of}`,
  slideNumber: (n) => `Slide ${n}`,
  slides: "Slides",
  startSlides: "Start the slides",
  stopSlides: "Stop the slides",
  mediaOf: (n, of) => `${n} of ${of}`,
  nothingToShow: "Nothing to show",
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  download: "Download",
  close: "Close",
  mediaBefore: "Previous",
  mediaAfter: "Next",
  notShown: "This file could not be shown.",
  notRead: "This file could not be read.",
  reading: "Reading the file",
  beginning: "Only the beginning is shown.",
  firstPicture: (n) => `${n}% of the first picture`,
  copied: "Copied",
  notCopied: "Could not copy",
  changes: (added, removed) =>
    added + removed ? `${added} added, ${removed} removed` : "No differences",
  layout: "Layout",
  unified: "Unified",
  split: "Split",
  unchanged: (n) => `Show ${n} unchanged lines`,
  removedLine: "Removed: ",
  addedLine: "Added: ",
  oldHeads: ["Old line", "New line", "Sign", "Text"],
  splitHeads: ["Old line", "Old sign", "Before", "New line", "New sign", "After"],
});
const less = matchMedia("(prefers-reduced-motion: reduce)");
const calm = (el) => less.matches || value(el, "--motion") === "0";
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
/** Writes text only when it differs: a watcher would run in circles. */
const say = (el, text) => el.textContent === text || (el.textContent = text);
const picture = (name) => {
  const i = make("span", "pd-icon");
  i.dataset.icon = name;
  i.ariaHidden = "true";
  return i;
};
const control = (label, icon, data, name = "") => {
  const b = make("button", `pd-button ${name}`.trim());
  b.type = "button";
  b.ariaLabel = label;
  Object.assign(b.dataset, { variant: "ghost", size: "icon", tip: label }, data);
  b.append(picture(icon));
  return b;
};
const disable = (b, yes) =>
  yes ? put(b, "aria-disabled", "true") : b.removeAttribute("aria-disabled");

// ---- Carousel
const CAROUSEL = ".pd-carousel";
const VIEWPORT = ".pd-carousel-viewport";
const shows = new WeakMap();
const piece = (box, what) =>
  [...box.querySelectorAll(what)].find((x) => x.closest(CAROUSEL) === box);
const slidesOf = (view) => [...view.children];
/** Where a slide starts, no further than the box scrolls. */
const placeOf = (view, slide) =>
  Math.min(slide.offsetLeft, Math.max(0, view.scrollWidth - view.clientWidth));
const nearest = (view) => {
  const far = slidesOf(view).map((s) => Math.abs(placeOf(view, s) - view.scrollLeft));
  return far.indexOf(Math.min(...far));
};
const runs = (box, c) =>
  Number(box.dataset.autoplay) > 0 &&
  c.count > 1 &&
  !c.over &&
  !c.within &&
  !c.stopped &&
  !less.matches;
function plan(box) {
  const c = shows.get(box);
  clearTimeout(c.timer);
  c.timer = 0;
  if (!runs(box, c)) return;
  c.timer = setTimeout(() => {
    if (!box.isConnected) return;
    if (document.hidden) return plan(box);
    goSlide(box, c.index === c.count - 1 ? 0 : c.index + 1);
  }, Number(box.dataset.autoplay));
}
/** The numbers under the slides, with one ground that goes to the one in view. */
function slidePages(box, c, nav) {
  const list = c.count > 1 ? pageList(c.index + 1, c.count) : [];
  const key = list.join();
  if (nav.dataset.list !== key || nav.children.length !== list.length) {
    const had = nav.contains(document.activeElement) && document.activeElement.ariaLabel;
    nav.dataset.list = key;
    nav.replaceChildren(
      ...list.map((p) => {
        if (!p) {
          const gap = make("span", "pd-page-gap", "\u2026");
          gap.ariaHidden = "true";
          return gap;
        }
        const b = make("button", "pd-button", String(p));
        b.type = "button";
        b.ariaLabel = words.slideNumber(p);
        Object.assign(b.dataset, { size: "sm", page: p });
        return b;
      }),
    );
    if (had) [...nav.children].find((b) => b.ariaLabel === had)?.focus({ preventScroll: true });
  }
  give(nav, "aria-label", words.slides);
  for (const b of nav.querySelectorAll("button")) {
    const here = Number(b.dataset.page) === c.index + 1;
    put(b, "data-variant", here ? "secondary" : "ghost");
    if (here) put(b, "aria-current", "true");
    else b.removeAttribute("aria-current");
  }
  const at = nav.querySelector("[aria-current]");
  if (!at?.offsetWidth) return delete nav.dataset.glides;
  nav.toggleAttribute("data-still", !("glides" in nav.dataset));
  const s = nav.style;
  s.setProperty("--pd-x", `${at.offsetLeft}px`);
  s.setProperty("--pd-y", `${at.offsetTop}px`);
  s.setProperty("--pd-w", `${at.offsetWidth}px`);
  s.setProperty("--pd-h", `${at.offsetHeight}px`);
  nav.dataset.glides = "";
}
function drawSlides(box) {
  const c = shows.get(box);
  put(box, "data-index", String(c.index));
  put(c.view, "aria-live", Number(box.dataset.autoplay) && !c.stopped ? "off" : "polite");
  const loop = box.hasAttribute("data-loop");
  for (const [what, end] of [
    [".pd-carousel-prev", c.index <= 0],
    [".pd-carousel-next", c.index >= c.count - 1],
  ]) {
    const b = piece(box, what);
    if (b) disable(b, c.count < 2 || (!loop && end));
  }
  const play_ = piece(box, ".pd-carousel-play");
  if (play_) {
    const label = c.stopped ? words.startSlides : words.stopSlides;
    put(play_, "aria-label", label);
    if (play_.dataset.tip) put(play_, "data-tip", label);
    const i = play_.querySelector(".pd-icon");
    if (i) put(i, "data-icon", c.stopped ? "player-play" : "player-pause");
  }
  const nav = piece(box, ".pd-carousel-pages");
  if (nav) slidePages(box, c, nav);
  const row = piece(box, ".pd-carousel-thumbnails");
  if (!row) return;
  [...row.children].forEach((b, i) =>
    i === c.index ? put(b, "aria-current", "true") : b.removeAttribute("aria-current"),
  );
  const at = row.children[c.index];
  // Only the row scrolls, never the page.
  if (at && c.thumbed !== c.index) {
    c.thumbed = c.index;
    row.scrollTo({
      left: at.offsetLeft - (row.clientWidth - at.offsetWidth) / 2,
      behavior: calm(row) ? "auto" : "smooth",
    });
  }
}
function showSlide(box, still = false) {
  const c = shows.get(box);
  const slide = slidesOf(c.view)[c.index];
  if (!slide) return;
  const left = placeOf(c.view, slide);
  if (Math.abs(c.view.scrollLeft - left) < 2) return;
  c.goal = left;
  c.view.scrollTo({ left, behavior: still || calm(c.view) ? "instant" : "smooth" });
}
/** The place changed, by us or by the hand. */
function atSlide(box, to) {
  const c = shows.get(box);
  if (to === c.index) return;
  c.index = to;
  drawSlides(box);
  plan(box);
  tell(box, "pd:change", { index: to });
}
function goSlide(box, to) {
  const c = shows.get(box);
  const n = c.count;
  if (!n) return;
  atSlide(box, box.hasAttribute("data-loop") ? ((to % n) + n) % n : clamp(to, 0, n - 1));
  showSlide(box);
}
function countSlides(box) {
  const c = shows.get(box);
  const all = slidesOf(c.view);
  // With several slides in view the last ones share a place, and that is one stop.
  c.count = c.view.clientWidth ? new Set(all.map((s) => placeOf(c.view, s))).size : all.length;
  c.index = clamp(c.index, 0, Math.max(0, c.count - 1));
  drawSlides(box);
  if (!c.timer) plan(box);
}
function setCarousel(box) {
  const view = piece(box, VIEWPORT);
  if (!view) return;
  let c = shows.get(box);
  const first = c?.view !== view;
  if (first) {
    const index = Number(box.dataset.index) || 0;
    c = { view, index, count: 0, stopped: false, timer: 0, goal: null, thumbed: index };
    shows.set(box, c);
    c.size = new ResizeObserver(() => {
      countSlides(box);
      showSlide(box, true);
    });
    c.size.observe(view);
  }
  give(box, "aria-roledescription", words.carousel);
  give(view, "tabindex", "0");
  const all = slidesOf(view);
  all.forEach((s, i) => {
    give(s, "role", "group");
    give(s, "aria-roledescription", words.slide);
    give(s, "aria-label", words.slideOf(i + 1, all.length));
  });
  // Set from outside.
  const asked = Number(box.dataset.index ?? c.index);
  const moved = !first && asked !== c.index;
  if (moved) c.index = asked;
  countSlides(box);
  if (moved || first) showSlide(box, first);
}
SET.push([CAROUSEL, setCarousel]);
WATCH.push("data-index", "data-autoplay", "data-loop");
const slideShow = (e) => {
  const box = up(e, CAROUSEL);
  return box && shows.has(box) ? [box, shows.get(box)] : [];
};
on("click", (e) => {
  const [box, c] = slideShow(e);
  if (!box) return;
  const b = up(e, "button");
  if (!b) return;
  if (b.matches(".pd-carousel-prev")) goSlide(box, c.index - 1);
  else if (b.matches(".pd-carousel-next")) goSlide(box, c.index + 1);
  else if (b.matches(".pd-carousel-play")) {
    c.stopped = !c.stopped;
    drawSlides(box);
    plan(box);
  } else if (b.parentElement.matches(".pd-carousel-pages")) goSlide(box, b.dataset.page - 1);
  else if (b.parentElement.matches(".pd-carousel-thumbnails"))
    goSlide(box, [...b.parentElement.children].indexOf(b));
});
on("keydown", (e) => {
  const [box, c] = slideShow(e);
  if (!box || e.defaultPrevented || up(e, "input, textarea, select, video, audio")) return;
  const to = { ArrowLeft: c.index - 1, ArrowRight: c.index + 1, Home: 0, End: c.count - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  goSlide(box, to);
});
// It waits under the mouse and with the focus inside.
const waits = (key, yes) => (e) => {
  const [box, c] = slideShow(e);
  if (!box || e.pointerType === "touch") return;
  if (!yes && box.contains(e.relatedTarget)) return;
  if (c[key] === yes) return;
  c[key] = yes;
  plan(box);
};
on("pointerover", waits("over", true));
on("pointerout", waits("over", false));
on("focusin", waits("within", true));
on("focusout", waits("within", false));
on(
  "scroll",
  (e) => {
    const view = e.target;
    if (!(view instanceof Element) || !view.matches(VIEWPORT)) return;
    const box = view.closest(CAROUSEL);
    const c = shows.get(box);
    if (!c) return;
    // Until a scroll of ours is there, the places on the way are not told.
    if (c.goal !== null) {
      if (Math.abs(view.scrollLeft - c.goal) < 2) c.goal = null;
      return;
    }
    if (view.clientWidth) atSlide(box, nearest(view));
  },
  true,
);
const hands = (e) => {
  const [, c] = up(e, VIEWPORT) ? slideShow(e) : [];
  if (c) c.goal = null;
};
on("wheel", hands, { passive: true });
on("touchstart", hands, { passive: true });
let drag = null;
let swallow = null;
on("pointerdown", (e) => {
  swallow = null;
  const view = up(e, VIEWPORT);
  if (!view) return;
  hands(e);
  // A finger scrolls by itself.
  if (e.pointerType !== "mouse" || e.button !== 0 || up(e, "video, audio, input")) return;
  drag = { view, x: e.clientX, left: view.scrollLeft, moved: false };
});
on("pointermove", (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved) {
    if (Math.abs(dx) < 5) return;
    drag.moved = true;
    // Only now: taken at once, a press on something in a slide would never reach it.
    drag.view.setPointerCapture?.(e.pointerId);
    drag.view.dataset.dragged = "";
  }
  drag.view.scrollLeft = drag.left - dx;
});
function lift() {
  const held = drag;
  drag = null;
  const box = held?.view.closest(CAROUSEL);
  if (!held?.moved || !shows.has(box)) return;
  const { view } = held;
  swallow = view;
  // Asked before it snaps again: that alone would take it back.
  const pulled = held.left - view.scrollLeft;
  let to = nearest(view);
  delete view.dataset.dragged;
  // A short pull is enough to go one on.
  const all = slidesOf(view);
  const start = all.findIndex((s) => Math.abs(placeOf(view, s) - held.left) < 2);
  if (to === start && Math.abs(pulled) > 40)
    to = clamp(start - Math.sign(pulled), 0, all.length - 1);
  if (!all[to]) return;
  const left = placeOf(view, all[to]);
  shows.get(box).goal = left;
  atSlide(box, Math.min(to, shows.get(box).count - 1));
  view.scrollTo({ left, behavior: calm(view) ? "instant" : "smooth" });
}
on("pointerup", lift);
on("pointercancel", lift);
on(
  "click",
  (e) => {
    if (!swallow || !(e.target instanceof Node) || !swallow.contains(e.target)) return;
    swallow = null;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);
on("dragstart", (e) => up(e, VIEWPORT) && e.preventDefault());

// ---- Gallery: tiles that open large, in numbered pages with data-size
const GALLERY = ".pd-gallery";
const drawnPages = new WeakMap();
function setGallery(box) {
  const grid = box.querySelector(".pd-gallery-grid");
  if (!grid) return;
  for (const t of grid.querySelectorAll("a[data-pd-lightbox]")) {
    give(t, "role", "button");
    give(t, "aria-haspopup", "dialog");
  }
  const all = [...grid.children];
  const size = Number(box.dataset.size) || 0;
  const total = Math.max(1, size ? Math.ceil(all.length / size) : 1);
  const page = clamp(Number(box.dataset.page) || 1, 1, total);
  all.forEach((li, i) => {
    const away = !!size && (i < (page - 1) * size || i >= page * size);
    if (li.hidden !== away) li.hidden = away;
  });
  let nav = box.querySelector(":scope > .pd-pagination");
  if (!size || all.length <= size) return nav?.remove();
  const noun = box.dataset.noun ?? "items";
  const key = [page, all.length, size, noun].join();
  if (nav && drawnPages.get(nav) === key) return;
  if (!nav) {
    nav = make("div", "pd-pagination");
    box.append(nav);
  }
  drawnPages.set(nav, key);
  pages(nav, { page, total: all.length, size, noun, go: (to) => turnGallery(box, to) });
  // Said apart from the other lists of a page.
  nav.querySelector(".pd-pages")?.setAttribute("aria-label", `${words.pages}, ${noun}`);
}
function turnGallery(box, to) {
  if ((Number(box.dataset.page) || 1) === to) return;
  box.dataset.page = to;
  setGallery(box);
  tell(box, "pd:change", { page: to });
}
SET.push([GALLERY, setGallery]);
WATCH.push("data-page", "data-size");
// An <a> that says it is a button answers Space as one.
on("keydown", (e) => {
  const t = up(e, "a[data-pd-lightbox][role=button]");
  if (!t || e.key !== " ") return;
  e.preventDefault();
  t.click();
});

// ---- Lightbox: one picture or video over the page. Its list, or the triggers that name it, says what there is
const LIGHTBOX = ".pd-lightbox";
const MAX_ZOOM = 5;
const boxes = new WeakMap();
const triggers = (d) => [...document.querySelectorAll(`[data-pd-lightbox="${CSS.escape(d.id)}"]`)];
function read(d) {
  const list = d.querySelector(".pd-lightbox-items");
  const all = list
    ? [...list.children].map((li) => li.querySelector("a")).filter(Boolean)
    : triggers(d)
        .filter((t) => t.dataset.index !== undefined)
        .sort((a, b) => a.dataset.index - b.dataset.index);
  return all.map((a) => ({
    src: a.getAttribute("href") ?? a.dataset.src ?? "",
    alt: a.dataset.alt ?? a.textContent.trim(),
    video: a.dataset.type === "video",
    poster: a.dataset.poster,
    name: a.dataset.name,
    caption: (list && a.nextElementSibling) || a.dataset.caption,
  }));
}
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) || 1;
const middle = (el, p) => {
  const r = el.getBoundingClientRect();
  return [p.x - r.left - r.width / 2, p.y - r.top - r.height / 2];
};
function buildLightbox(d) {
  const b = { items: [], index: 0, s: 1, x: 0, y: 0, src: null };
  boxes.set(d, b);
  const bar = make("div", "pd-lightbox-bar");
  b.count = make("span", "pd-lightbox-count");
  b.count.ariaLive = "polite";
  b.out = control(words.zoomOut, "zoom-out");
  b.out.onclick = () => zoom(d, (s) => s / 1.5);
  b.in = control(words.zoomIn, "zoom-in");
  b.in.onclick = () => zoom(d, (s) => s * 1.5);
  b.save = make("a", "pd-button");
  b.save.ariaLabel = words.download;
  Object.assign(b.save.dataset, { variant: "ghost", size: "icon", tip: words.download });
  b.save.append(picture("download"));
  const x = control(d.dataset.close ?? words.close, "x");
  x.onclick = () => d.close();
  bar.append(b.count, b.out, b.in, b.save, x);
  b.stage = make("div", "pd-lightbox-stage");
  b.view = make("div", "pd-lightbox-view");
  b.turn = make("div", "pd-lightbox-turn");
  b.view.append(b.turn);
  const arrow = (label, by, name) => {
    const a = control(label, `chevron-${name}`, { variant: "outline" }, "pd-lightbox-step");
    delete a.dataset.tip;
    a.dataset.side = name;
    a.onclick = () => goMedia(d, b.index + by);
    return a;
  };
  b.prev = arrow(words.mediaBefore, -1, "left");
  b.next = arrow(words.mediaAfter, 1, "right");
  b.stage.append(b.view, b.prev, b.next);
  b.caption = make("div", "pd-lightbox-caption");
  d.prepend(bar, b.stage, b.caption);
  d.dataset.ready = "";
  hold(d, b);
  return b;
}
const lightboxOf = (d) => {
  const b = boxes.get(d);
  return b?.stage.isConnected ? b : buildLightbox(d);
};
/** Moves and grows the picture: never further than its own edge. */
function paint(d) {
  const b = boxes.get(d);
  const wide = (b.view.clientWidth * (b.s - 1)) / 2;
  const high = (b.view.clientHeight * (b.s - 1)) / 2;
  b.x = clamp(b.x, -wide, wide);
  b.y = clamp(b.y, -high, high);
  const img = b.turn.querySelector("img");
  if (img) {
    img.style.translate = `${b.x}px ${b.y}px`;
    img.style.scale = String(b.s);
  }
  b.view.dataset.zoom = b.s;
  b.view.toggleAttribute("data-zoomed", b.s > 1);
  disable(b.out, b.s <= 1);
  disable(b.in, b.s >= MAX_ZOOM);
}
/** `px` and `py` are from the middle of the stage: that point stays where it is. */
function zoom(d, to, px = 0, py = 0) {
  const b = boxes.get(d);
  if (b.items[b.index]?.video) return;
  const s = clamp(to(b.s), 1, MAX_ZOOM);
  const k = s / b.s;
  b.x = px - (px - b.x) * k;
  b.y = py - (py - b.y) * k;
  b.s = s;
  paint(d);
}
function pan(d, dx, dy) {
  const b = boxes.get(d);
  b.x += dx;
  b.y += dy;
  paint(d);
}
function drawMedia(d, back = 0) {
  const b = boxes.get(d);
  const item = b.items[b.index];
  const n = b.items.length;
  say(b.count, n ? words.mediaOf(b.index + 1, n) : words.nothingToShow);
  b.out.hidden = b.in.hidden = !item || item.video;
  b.save.hidden = !item;
  if (item) {
    b.save.setAttribute("href", item.src);
    b.save.setAttribute("download", item.name ?? "");
  }
  b.view.toggleAttribute("data-video", !!item?.video);
  const loop = d.hasAttribute("data-loop");
  b.prev.hidden = b.next.hidden = n < 2;
  disable(b.prev, !loop && b.index <= 0);
  disable(b.next, !loop && b.index >= n - 1);
  if (b.src !== (item?.src ?? null)) {
    b.src = item?.src ?? null;
    // Another picture starts as a whole again.
    Object.assign(b, { s: 1, x: 0, y: 0 });
    let el = null;
    if (item) {
      el = document.createElement(item.video ? "video" : "img");
      if (item.video) {
        Object.assign(el, { controls: true, playsInline: true, preload: "metadata" });
        if (item.poster) el.poster = item.poster;
        el.ariaLabel = item.alt;
      } else {
        el.alt = item.alt;
        el.draggable = false;
      }
      el.src = item.src;
    }
    b.turn.replaceChildren(...(el ? [el] : []));
    if (back) {
      const far = number(b.turn, "--m-slide") * back;
      for (const a of b.turn.getAnimations()) a.cancel();
      play(
        b.turn,
        [
          { opacity: 0, transform: `translateX(${far}px)` },
          { opacity: 1, transform: "none" },
        ],
        "--m-pop",
        "--ease",
      );
    }
  }
  const words_ = item?.caption;
  if (words_ instanceof Element)
    b.caption.replaceChildren(...[...words_.childNodes].map((x) => x.cloneNode(true)));
  else b.caption.textContent = words_ ?? "";
  paint(d);
}
function goMedia(d, to) {
  const b = boxes.get(d);
  const n = b.items.length;
  if (!n) return;
  const next = d.hasAttribute("data-loop") ? ((to % n) + n) % n : clamp(to, 0, n - 1);
  if (next === b.index) return;
  const back = next < b.index ? -1 : 1;
  b.index = next;
  drawMedia(d, back);
  tell(d, "pd:change", { index: next });
}
function showMedia(d, index = 0) {
  const b = lightboxOf(d);
  b.items = read(d);
  b.index = clamp(index, 0, Math.max(0, b.items.length - 1));
  b.src = null;
  open(d);
  drawMedia(d);
  tell(d, "pd:change", { index: b.index });
}
api.lightbox = (what, index) => {
  const d = typeof what === "string" ? byId(what) : what;
  if (d) showMedia(d, index);
};
/** Wheel, pinch and a double press zoom, a drag pans, and a swipe goes on. */
function hold(d, b) {
  const points = new Map();
  let swipe = null;
  const { view } = b;
  const video = () => b.items[b.index]?.video;
  view.addEventListener(
    "wheel",
    (e) => {
      if (video()) return;
      e.preventDefault();
      const to = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002));
      zoom(d, (s) => s * to, ...middle(view, { x: e.clientX, y: e.clientY }));
    },
    { passive: false },
  );
  view.addEventListener("dblclick", (e) => {
    const at = middle(view, { x: e.clientX, y: e.clientY });
    zoom(d, (s) => (s > 1 ? 1 : 2.5), ...at);
  });
  view.addEventListener("pointerdown", (e) => {
    if (video() || e.button !== 0) return;
    view.setPointerCapture?.(e.pointerId);
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // Two fingers zoom, they never turn the page.
    swipe = points.size === 1 ? { x: e.clientX, y: e.clientY } : null;
    view.dataset.held = "";
  });
  view.addEventListener("pointermove", (e) => {
    const was = points.get(e.pointerId);
    if (!was) return;
    const now = { x: e.clientX, y: e.clientY };
    const other = [...points].find(([id]) => id !== e.pointerId)?.[1];
    points.set(e.pointerId, now);
    if (!other) return pan(d, now.x - was.x, now.y - was.y);
    const grow_ = apart(now, other) / apart(was, other);
    const at = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 };
    zoom(d, (s) => s * grow_, ...middle(view, at));
    pan(d, (now.x - was.x) / 2, (now.y - was.y) / 2);
  });
  const release = (e) => {
    const from_ = swipe;
    points.delete(e.pointerId);
    if (points.size) return;
    delete view.dataset.held;
    swipe = null;
    if (!from_ || b.s > 1 || e.type === "pointercancel") return;
    const [dx, dy] = [e.clientX - from_.x, e.clientY - from_.y];
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) goMedia(d, b.index - Math.sign(dx));
  };
  view.addEventListener("pointerup", release);
  view.addEventListener("pointercancel", release);
}
on("keydown", (e) => {
  const d = up(e, LIGHTBOX);
  const b = boxes.get(d);
  // A video answers its own keys.
  if (!b || e.target instanceof HTMLMediaElement || e.altKey || e.ctrlKey || e.metaKey) return;
  const zoomed = b.s > 1;
  const act = {
    ArrowLeft: () => (zoomed ? pan(d, 60, 0) : goMedia(d, b.index - 1)),
    ArrowRight: () => (zoomed ? pan(d, -60, 0) : goMedia(d, b.index + 1)),
    ArrowUp: () => pan(d, 0, 60),
    ArrowDown: () => pan(d, 0, -60),
    Home: () => goMedia(d, 0),
    End: () => goMedia(d, b.items.length - 1),
    "+": () => zoom(d, (s) => s * 1.5),
    "=": () => zoom(d, (s) => s * 1.5),
    "-": () => zoom(d, (s) => s / 1.5),
    0: () => zoom(d, () => 1),
  }[e.key];
  if (!act) return;
  e.preventDefault();
  act();
});
on("click", (e) => {
  const t = up(e, "[data-pd-lightbox]");
  // A press that wants the file in a tab of its own is left to the browser.
  if (!t || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;
  const d = byId(t.dataset.pdLightbox);
  if (!d) return;
  e.preventDefault();
  showMedia(d, Number(t.dataset.index) || 0);
});
// The gallery behind turns its page along.
on("pd:change", (e) => {
  const d = e.target;
  if (!(d instanceof HTMLDialogElement) || !d.matches(LIGHTBOX)) return;
  for (const t of triggers(d)) {
    const box = t.closest(GALLERY);
    const size = Number(box?.dataset.size);
    if (size) return turnGallery(box, Math.floor(e.detail.index / size) + 1);
  }
});
on(
  "close",
  (e) => {
    const d = e.target;
    const b = boxes.get(d);
    if (!b || d.open) return;
    b.turn.querySelector("video")?.pause();
    // Back to the tile of what was seen last.
    triggers(d)
      .find((t) => t.dataset.index === String(b.index) && t.checkVisibility?.() !== false)
      ?.focus({ preventScroll: true });
  },
  true,
);
SET.push([
  LIGHTBOX,
  (d) => {
    const b = lightboxOf(d);
    // Opened by another way, such as Paradise.open().
    if (d.open && b.src === null) {
      b.items = read(d);
      drawMedia(d);
    }
  },
]);

// ---- File preview: a text that has to be fetched, and what cannot be shown
const MOST_TEXT = 100_000;
const asked = new WeakSet();
function fallback(body, why) {
  const box = make("div", "pd-file-preview-fallback");
  const down = body.closest(".pd-file-preview")?.querySelector("a[download]")?.cloneNode(true);
  box.append(picture("file"), make("p", "", why), ...(down ? [down] : []));
  body.replaceChildren(box);
}
function showText(el) {
  const body = el.closest(".pd-file-preview-body");
  const src = el.dataset.pdText;
  asked.add(el);
  const wait = make("div", "pd-file-preview-wait");
  wait.setAttribute("role", "status");
  const ring = make("span", "pd-spinner");
  ring.ariaHidden = "true";
  wait.append(ring, make("span", "pd-sr-only", words.reading));
  el.replaceChildren(wait);
  fetch(src)
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.statusText))))
    .then((all) => {
      const pre = make("pre", "pd-file-preview-text", all.slice(0, MOST_TEXT));
      pre.tabIndex = 0;
      pre.ariaLabel = el.dataset.name ?? "";
      const more = all.length > MOST_TEXT ? make("p", "pd-file-preview-more", words.beginning) : "";
      el.replaceChildren(pre, more);
    })
    .catch(() => fallback(body, words.notRead));
}
const failed = (el) => {
  const body = el.parentElement?.closest(".pd-file-preview-body");
  if (body) fallback(body, words.notShown);
};
on(
  "error",
  (e) => e.target instanceof Element && e.target.matches("img, video, audio") && failed(e.target),
  true,
);
SET.push([
  ".pd-file-preview",
  (box) => {
    const text = box.querySelector("[data-pd-text]");
    if (text && !asked.has(text)) showText(text);
    // What failed before the script came.
    const img = box.querySelector(".pd-file-preview-body img");
    if (img?.complete) img.decode().catch(() => failed(img));
    const media = box.querySelector(".pd-file-preview-body :is(video, audio)");
    if (media?.error) failed(media);
  },
]);

// ---- Image compare: a range over the two pictures moves the line
function compare(input) {
  const box = input.closest(".pd-image-compare");
  box.style.setProperty("--pd-at", input.value);
  put(input, "aria-valuetext", words.firstPicture(Math.round(input.value)));
}
const COMPARE = ".pd-image-compare > input[type=range]";
SET.push([
  ".pd-image-compare",
  (box) => box.querySelector(COMPARE) && compare(box.querySelector(COMPARE)),
]);
on("input", (e) => up(e, COMPARE) && compare(e.target));
on(
  "change",
  (e) => up(e, COMPARE) && tell(e.target, "pd:change", { value: Number(e.target.value) }),
);
on("reset", (e) =>
  setTimeout(() => {
    for (const i of e.target.querySelectorAll(COMPARE)) compare(i);
  }),
);
on("keydown", (e) => {
  const i = up(e, COMPARE);
  const by = { ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10 }[e.key];
  if (!i || !by || !e.shiftKey) return;
  e.preventDefault();
  i.value = Number(i.value) + by;
  i.dispatchEvent(new Event("input", { bubbles: true }));
  i.dispatchEvent(new Event("change", { bubbles: true }));
});

// ---- Code block: wrap and copy
const CODE = ".pd-code-block";
const resting = new WeakMap();
SET.push([
  CODE,
  (box) => {
    const b = box.querySelector(".pd-code-block-wrap");
    if (b) put(b, "aria-pressed", String(box.hasAttribute("data-wrap")));
    if (!box.querySelector(":scope > [role=status]")) {
      const s = make("span", "pd-sr-only");
      s.setAttribute("role", "status");
      box.append(s);
    }
  },
]);
WATCH.push("data-wrap");
on("click", (e) => {
  const b = up(e, ".pd-code-block-wrap, .pd-code-block-copy");
  const box = b?.closest(CODE);
  if (!box) return;
  if (b.matches(".pd-code-block-wrap")) {
    const wrap = box.toggleAttribute("data-wrap");
    put(b, "aria-pressed", String(wrap));
    return tell(box, "pd:change", { wrap });
  }
  if (b.getAttribute("aria-busy") === "true") return;
  const text = [...box.querySelectorAll(".pd-code-text")].map((x) => x.textContent).join("\n");
  const end = (state, word) => {
    const label = (b.dataset.label ??= b.getAttribute("aria-label"));
    const status = box.querySelector(":scope > [role=status]");
    b.removeAttribute("aria-busy");
    b.dataset.state = state;
    b.setAttribute("aria-label", word);
    if (status) status.textContent = word;
    clearTimeout(resting.get(b));
    resting.set(
      b,
      setTimeout(() => {
        delete b.dataset.state;
        b.setAttribute("aria-label", label);
        if (status) status.textContent = "";
      }, 1300),
    );
  };
  b.setAttribute("aria-busy", "true");
  Promise.resolve()
    .then(() => navigator.clipboard.writeText(text))
    .then(
      () => end("done", words.copied),
      () => end("error", words.notCopied),
    );
});

// ---- Diff view: the script finds what changed between the two texts
const MOST_CHANGES = 2000;
/** The shortest way from `a` to `b` (Myers), after the same start and end are taken off. */
function diff(a, b, most = MOST_CHANGES) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (
    end < a.length - start &&
    end < b.length - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  )
    end++;
  const same = (value_) => ({ type: "same", value: value_ });
  return [
    ...a.slice(0, start).map(same),
    ...between(a.slice(start, a.length - end), b.slice(start, b.length - end), most),
    ...a.slice(a.length - end).map(same),
  ];
}
/** On diagonal `k`, whether the step came from above (an addition) or from the left. */
const down = (at, k, d) => k === -d || (k !== d && at(k - 1) < at(k + 1));
function between(a, b, most) {
  const n = a.length;
  const m = b.length;
  const all = () => [
    ...a.map((v) => ({ type: "del", value: v })),
    ...b.map((v) => ({ type: "add", value: v })),
  ];
  if (!n || !m) return all();
  const max = Math.min(n + m, most);
  const v = new Int32Array(2 * max + 2);
  const trace = [];
  for (let d = 0; d <= max; d++) {
    // What stood before this round, from diagonal -d to d.
    trace.push(v.slice(max - d, max + d + 1));
    for (let k = -d; k <= d; k += 2) {
      const at = (i) => v[max + i] ?? 0;
      let x = down(at, k, d) ? at(k + 1) : at(k - 1) + 1;
      while (x < n && x - k < m && a[x] === b[x - k]) x++;
      v[max + k] = x;
      if (x >= n && x - k >= m) return walk(a, b, trace);
    }
  }
  return all();
}
function walk(a, b, trace) {
  const out = [];
  let x = a.length;
  let y = b.length;
  for (let d = trace.length - 1; d >= 0; d--) {
    const row = trace[d];
    const at = (i) => row[d + i] ?? 0;
    const k = x - y;
    const add = down(at, k, d);
    const from_ = d === 0 ? 0 : add ? at(k + 1) : at(k - 1);
    const fromY = d === 0 ? 0 : from_ - (add ? k + 1 : k - 1);
    while (x > from_ && y > fromY && a[x - 1] === b[y - 1]) {
      out.push({ type: "same", value: a[--x] });
      y--;
    }
    if (d === 0) break;
    out.push(add ? { type: "add", value: b[--y] } : { type: "del", value: a[--x] });
    x = from_;
    y = fromY;
  }
  return out.reverse();
}
const wordsOf = (line) => line.match(/[\p{L}\p{M}\p{N}_]+|\s+|[^\p{L}\p{M}\p{N}_\s]/gu) ?? [];
/** What of two lines differs, word by word. Null when they have too little in common for marks to help. */
function wordDiff(before, after) {
  const parts = diff(wordsOf(before), wordsOf(after), 500);
  const kept = parts.reduce((n, p) => n + (p.type === "same" ? p.value.trim().length : 0), 0);
  const size = Math.max(before.replace(/\s/g, "").length, after.replace(/\s/g, "").length);
  if (!size || kept / size < 0.3) return null;
  const side = (skip) =>
    parts.reduce((spans, p) => {
      if (p.type === skip) return spans;
      const changed = p.type !== "same";
      const last = spans.at(-1);
      if (last && last.changed === changed) last.text += p.value;
      else spans.push({ text: p.value, changed });
      return spans;
    }, []);
  return { before: side("add"), after: side("del") };
}
const splitLines = (text) =>
  text ? text.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n") : [];
/** The lines of both texts in the order they are read, with their numbers and the words that changed. */
function diffLines(before, after) {
  let old = 0;
  let now = 0;
  const lines = diff(splitLines(before), splitLines(after)).map((p) => {
    const line = { type: p.type, text: p.value };
    if (p.type !== "add") line.old = ++old;
    if (p.type !== "del") line.now = ++now;
    return line;
  });
  // In each run of changes the first line taken out belongs to the first put in, and so on.
  for (let i = 0; i < lines.length;) {
    if (lines[i].type === "same") {
      i++;
      continue;
    }
    let end = i;
    while (end < lines.length && lines[end].type !== "same") end++;
    const run = lines.slice(i, end);
    const added = run.filter((l) => l.type === "add");
    run
      .filter((l) => l.type === "del")
      .forEach((gone, n) => {
        const come = added[n];
        const marks_ = come && wordDiff(gone.text, come.text);
        if (marks_) [gone.spans, come.spans] = [marks_.before, marks_.after];
      });
    i = end;
  }
  return lines;
}
/** Two lines beside each other: what was, and what is. */
function pairs(lines) {
  const rows = [];
  let gone = [];
  let come = [];
  const flush = () => {
    for (let i = 0; i < Math.max(gone.length, come.length); i++) rows.push([gone[i], come[i]]);
    [gone, come] = [[], []];
  };
  for (const l of lines)
    if (l.type === "del") gone.push(l);
    else if (l.type === "add") come.push(l);
    else {
      flush();
      rows.push([l, l]);
    }
  flush();
  return rows;
}
const td = (name, text) => make("td", name, text);
function cells(line) {
  if (!line) {
    const none = td("pd-diff-none");
    none.colSpan = 2;
    return [none];
  }
  const sign = td("pd-diff-sign", { del: "\u2212", add: "+" }[line.type] ?? "");
  sign.ariaHidden = "true";
  const text = td("pd-diff-text");
  const said_ = { del: words.removedLine, add: words.addedLine }[line.type];
  if (said_) text.append(make("span", "pd-sr-only", said_));
  if (line.spans)
    text.append(...line.spans.map((s) => (s.changed ? make("mark", "", s.text) : s.text)));
  else text.append(line.text);
  sign.dataset.type = text.dataset.type = line.type;
  return [sign, text];
}
function diffRow(view, [left, right]) {
  const tr = make("tr");
  tr.dataset.type = left?.type ?? right?.type;
  const num = (n) => td("pd-diff-number", n ?? "");
  if (view === "split") tr.append(num(left?.old), ...cells(left), num(right?.now), ...cells(right));
  else tr.append(num(left?.old), num(left?.now), ...cells(left));
  return tr;
}
const diffs = new WeakMap();
function diffBody(box) {
  const d = diffs.get(box);
  const view = box.dataset.view === "split" ? "split" : "unified";
  const context = Number(box.dataset.context ?? 3);
  const { lines } = d;
  const rows = view === "split" ? pairs(lines) : lines.map((l) => [l, undefined]);
  const near = rows.map(() => false);
  rows.forEach((r, i) => {
    if (!r.some((l) => l && l.type !== "same")) return;
    for (let j = Math.max(0, i - context); j <= Math.min(rows.length - 1, i + context); j++)
      near[j] = true;
  });
  const changes = lines.some((l) => l.type !== "same");
  const body = [];
  for (let i = 0; i < rows.length; i++) {
    // A fold is known by the old number of its first line, which both views have.
    const key = rows[i][0]?.old ?? 0;
    if (changes && !near[i] && !d.open.has(key)) {
      let end = i;
      while (end < rows.length && !near[end]) end++;
      // A single line is shorter than the key that would show it.
      if (end - i > 1) {
        const tr = make("tr", "pd-diff-fold");
        const cell = td();
        cell.colSpan = view === "split" ? 6 : 4;
        const b = make("button", "pd-button", words.unchanged(end - i));
        b.type = "button";
        Object.assign(b.dataset, { variant: "ghost", size: "sm" });
        b.onclick = () => {
          d.open.add(key);
          diffBody(box);
          d.region.focus({ preventScroll: true });
        };
        cell.append(b);
        tr.append(cell);
        body.push(tr);
        i = end - 1;
        continue;
      }
    }
    // An opened fold stays open to its end.
    if (d.open.has(key) && !near[i]) {
      for (; i < rows.length && !near[i]; i++) body.push(diffRow(view, rows[i]));
      i--;
      continue;
    }
    body.push(diffRow(view, rows[i]));
  }
  const heads = view === "split" ? words.splitHeads : words.oldHeads;
  const head_ = make("thead", "pd-sr-only");
  const tr = make("tr");
  tr.append(...heads.map((h) => make("th", "", h)));
  head_.append(tr);
  const tbody = make("tbody");
  tbody.append(...body);
  d.table.replaceChildren(head_, tbody);
}
function layoutKeys(box) {
  const group = make("div", "pd-diff-layout");
  group.setAttribute("role", "radiogroup");
  group.ariaLabel = words.layout;
  const name = `pd-diff-${++count}`;
  for (const v of ["unified", "split"]) {
    const label = make("label");
    const radio = make("input");
    // Of no form, so nothing of it is ever sent.
    radio.setAttribute("form", "pd-none");
    Object.assign(radio, { type: "radio", name, value: v, className: "pd-sr-only" });
    radio.onchange = () => {
      box.dataset.view = v;
      setDiff(box);
      tell(box, "pd:change", { view: v });
    };
    label.append(radio, make("span", "", words[v]));
    group.append(label);
  }
  return group;
}
function setDiff(box) {
  const before = box.querySelector(":scope > .pd-diff-before");
  const after = box.querySelector(":scope > .pd-diff-after");
  const head_ = box.querySelector(":scope > .pd-diff-head");
  if (!before || !after || !head_) return;
  let d = diffs.get(box);
  if (!d?.region.isConnected) {
    d = { of: null, open: new Set(), region: make("div", "pd-diff-box") };
    diffs.set(box, d);
    d.changes = make("span", "pd-diff-changes");
    d.layout = layoutKeys(box);
    head_.append(d.changes, d.layout);
    d.region.setAttribute("role", "region");
    d.region.ariaLabel = box.querySelector(".pd-diff-name")?.textContent ?? "";
    d.region.tabIndex = 0;
    d.table = make("table");
    d.region.append(d.table);
    box.append(d.region);
    box.dataset.ready = "";
  }
  const view = box.dataset.view === "split" ? "split" : "unified";
  put(box, "data-view", view);
  for (const r of d.layout.querySelectorAll("input")) r.checked = r.value === view;
  const of = JSON.stringify([before.textContent, after.textContent]);
  const how = `${view} ${box.dataset.context}`;
  if (of !== d.of) {
    d.of = of;
    d.lines = diffLines(before.textContent, after.textContent);
    d.open.clear();
    d.how = null;
    const added = d.lines.filter((l) => l.type === "add").length;
    say(d.changes, words.changes(added, d.lines.filter((l) => l.type === "del").length));
  }
  if (how === d.how) return;
  d.how = how;
  diffBody(box);
}
SET.push([".pd-diff-view", setDiff]);
WATCH.push("data-view", "data-context");
