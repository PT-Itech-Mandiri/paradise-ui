// Everything listens on the document and keeps its state in the browser (an open <dialog>, an open popover), so parts that
// Livewire, Turbo or htmx put in later work without another call.
(() => {
  "use strict";
  if (window.Paradise) return;
  const root = document.documentElement;
  const byId = (id) => (id ? document.getElementById(id) : null);
  const on = (type, run, how) => document.addEventListener(type, run, how);
  const up = (e, what) => (e.target instanceof Element ? e.target.closest(what) : null);
  const tell = (el, type, detail) =>
    el.dispatchEvent(new CustomEvent(type, { bubbles: true, cancelable: true, detail }));
  const off = (el) => el.matches(':disabled, [aria-disabled="true"]');
  const value = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
  /** A value such as `calc(180ms * 1)`: numbers that are multiplied, in milliseconds or pixels. */
  const number = (el, name) =>
    (value(el, name).match(/[\d.]+(ms|s)?/g) ?? [0]).reduce(
      (n, v) => n * Number.parseFloat(v) * (/[\d.]s$/.test(v) ? 1000 : 1),
      1,
    );
  /** Plays frames with a time and a curve of the style. Nothing moves with --motion: 0 or for who asked for less movement. */
  const play = (el, frames, time = "--m-glide", ease = "--ease-glide", more = {}) => {
    const duration = number(el, time) * (more.times ?? 1);
    if (!duration) return null;
    const how = { duration, pseudoElement: more.pseudoElement };
    try {
      return el.animate(frames, { ...how, easing: value(el, ease) || "ease-out" });
    } catch {
      // A browser that does not know linear() yet.
      return el.animate(frames, { ...how, easing: "ease-out" });
    }
  };
  /** Writes only what is not there yet: the page may know better, and a watcher would run in circles. */
  const give = (el, name, text) => el.hasAttribute(name) || el.setAttribute(name, text);
  const put = (el, name, text) => el.getAttribute(name) === text || el.setAttribute(name, text);
  const CAN =
    ":is(a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex='0']):not(:disabled)";
  let count = 0;
  const idOf = (el) => (el.id ||= `pd-${++count}`);
  let keys = false;
  on("keydown", () => (keys = true), true);
  on("pointerdown", () => (keys = false), true);

  // ---- The look: data-style, data-accent, data-density and .dark on <html>, kept under the name the React parts use
  const KEY = "paradise-look";
  const LOOK = ["style", "accent", "density"];
  const saved = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) ?? {};
    } catch {
      return {};
    }
  };
  const wearing = () => ({
    style: root.dataset.style ?? "lobby",
    accent: root.dataset.accent ?? "red",
    density: root.dataset.density ?? null,
    mode: root.classList.contains("dark") ? "dark" : "light",
  });
  const wear = (look) => {
    for (const k of LOOK)
      if (look[k]) root.dataset[k] = look[k];
      else if (look[k] === null) delete root.dataset[k];
    if (!look.mode) return;
    root.classList.toggle("dark", look.mode === "dark");
    // Firefox keeps the old colours of a popup that is open and had to move to its other side, until it gets a style of its own.
    for (const p of document.querySelectorAll(":popover-open"))
      p.style.setProperty("--pd-mode", look.mode);
  };
  const showLook = () => {
    const now = wearing();
    for (const el of document.querySelectorAll("[data-pd-look]")) {
      const k = el.dataset.pdLook;
      if (el.matches("select")) el.value = now[k] ?? "";
      else put(el, "aria-pressed", String(now[k] === (el.value || "dark")));
    }
  };
  const look = (next) => {
    wear(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(wearing()));
    } catch {
      // A private window keeps nothing. The look still changes.
    }
    showLook();
    tell(root, "pd:look", wearing());
  };
  wear(saved());
  on("change", (e) => {
    const s = up(e, "select[data-pd-look]");
    if (s) look({ [s.dataset.pdLook]: s.value || null });
  });
  on("click", (e) => {
    const b = up(e, "button[data-pd-look]");
    if (!b) return;
    const k = b.dataset.pdLook;
    look({ [k]: b.value || (wearing().mode === "dark" ? "light" : "dark") });
  });

  // ---- Buttons that wait take no second press
  on(
    "click",
    (e) => {
      if (!up(e, '.pd-button:is([aria-busy="true"], [aria-disabled="true"])')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );

  // ---- What can grow: a box that changes with what is in it glides to its new height
  // What folds does so in CSS where the browser can go to a height it does not know yet.
  const folds = CSS.supports("interpolate-size", "allow-keywords");
  const ROOM = `.pd-dialog, .pd-field, .pd-popover:not(.pd-nav-panel), .pd-room${folds ? "" : ", .pd-accordion-item"}`;
  const rooms = new WeakMap();
  const typing = (box) => {
    const at = document.activeElement;
    return at?.matches("textarea, [contenteditable]") && box.contains(at);
  };
  function grow(box, from) {
    const r = rooms.get(box);
    const old = r.run;
    r.run = null;
    old?.cancel();
    // What it wants to be, now that nothing holds it.
    [r.w, r.h] = [box.offsetWidth, box.offsetHeight];
    const run =
      r.h &&
      Math.abs(from - r.h) >= 2 &&
      play(box, [{ height: `${from}px` }, { height: `${r.h}px` }]);
    if (!run) return grown(box, r);
    r.run = run;
    sizes.unobserve(box);
    box.dataset.moving = "";
    r.inside.observe(box, { childList: true, subtree: true, characterData: true });
    run.onfinish = run.oncancel = () => r.run === run && grown(box, r);
  }
  function grown(box, r) {
    r.run = null;
    r.inside.disconnect();
    if (!("moving" in box.dataset)) return;
    delete box.dataset.moving;
    sizes.observe(box);
  }
  const sizes =
    "ResizeObserver" in window &&
    new ResizeObserver((all) => {
      for (const { target: box } of all) {
        const r = rooms.get(box);
        if (r.run) continue;
        const [w, h] = [r.w, r.h];
        [r.w, r.h] = [box.offsetWidth, box.offsetHeight];
        // The first size, another width and what someone types are not for gliding.
        // Nor what a field in it is already doing step by step.
        if (h && r.h && w === r.w && !typing(box) && !box.querySelector("[data-moving]"))
          grow(box, h);
      }
    });
  function setRoom(box) {
    if (!sizes || rooms.has(box)) return;
    rooms.set(box, {
      w: 0,
      h: 0,
      run: null,
      inside: new MutationObserver(() => grow(box, box.offsetHeight)),
    });
    sizes.observe(box);
  }

  // ---- Dialogs and drawers
  const DIALOG = ".pd-dialog, .pd-drawer";
  const isDialog = (el) => el instanceof HTMLDialogElement && el.matches(DIALOG);
  const someDialog = () => document.querySelector(":is(.pd-dialog, .pd-drawer):modal");
  /** Its button goes along: that is where the browser puts it. */
  const from = (popover) => ({ source: opener(popover) ?? undefined });
  const open = (what) => {
    const d = typeof what === "string" ? byId(what) : what;
    if (!(d instanceof HTMLDialogElement)) d?.showPopover?.(from(d));
    else if (!d.open) d.showModal();
  };
  const close = (what) => {
    const d = typeof what === "string" ? byId(what) : what;
    if (!(d instanceof HTMLDialogElement)) {
      if (d?.matches(":popover-open")) d.hidePopover();
    } else if (d.open) d.close();
  };
  if (!("commandForElement" in HTMLButtonElement.prototype))
    on("click", (e) => {
      const b = up(e, "button[commandfor]");
      if (!b || off(b) || e.defaultPrevented) return;
      const does = { "show-modal": open, close }[b.getAttribute("command")];
      does?.(b.getAttribute("commandfor"));
    });
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    // A press that begins and ends beside the dialog closes it. Choosing text and letting go outside does not.
    const beside = (e) => {
      if (!isDialog(e.target) || e.target.getAttribute("closedby") !== "any") return false;
      const r = e.target.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let began = false;
    on("pointerdown", (e) => (began = beside(e)));
    on("click", (e) => began && beside(e) && e.target.close());
  }
  // Where the middle scrolls, the browser gives the focus to that box and not to the first field in it.
  on("focusin", (e) => {
    const d = e.target.matches?.(".pd-dialog-body, .pd-drawer-body") && e.target.closest("dialog");
    if (d && !d.contains(e.relatedTarget)) e.target.querySelector(CAN)?.focus();
  });
  let pile = [];
  function setDialog(d) {
    const at = pile.indexOf(d);
    give(d, "closedby", "any");
    const title = d.querySelector(".pd-dialog-title");
    const text = d.querySelector(".pd-dialog-text, .pd-drawer-text");
    if (title && !d.hasAttribute("aria-label")) give(d, "aria-labelledby", idOf(title));
    if (text) give(d, "aria-describedby", idOf(text));
    // The server sends a form back with its errors: the dialog it was in opens again.
    if (d.hasAttribute("data-open")) {
      d.removeAttribute("data-open");
      open(d);
    } else if (!d.open && d.matches(":modal")) {
      // Something patched the page and took `open` away. The dialog still holds the page, so it has to be seen.
      d.setAttribute("open", "");
    }
    // One over the other: those behind know how many are in front of them.
    pile = pile.filter((x) => x !== d && x.matches(":modal"));
    if (d.matches(":modal")) pile.splice(at < 0 ? pile.length : at, 0, d);
    pile.forEach((x, i) => {
      const front = pile.length - 1 - i;
      x.toggleAttribute("data-behind", front > 0);
      x.style.setProperty("--pd-behind", front);
    });
  }

  // ---- Popovers: next to what opened them, over or under it
  const POPUP = ".pd-menu, .pd-popover, .pd-listbox";
  const openers = new WeakMap();
  const opener = (popup) => {
    const last = openers.get(popup);
    return last?.isConnected
      ? last
      : document.querySelector(`[popovertarget="${CSS.escape(popup.id)}"]`);
  };
  on(
    "click",
    (e) => {
      const b = up(e, "[popovertarget]");
      const p = byId(b?.getAttribute("popovertarget"));
      if (p) openers.set(p, b);
    },
    true,
  );
  // Chromium knew position-area some versions before it tied a popup to the button that opens it.
  const anchors =
    CSS.supports("position-area", "block-end") &&
    !(/Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] < 135);
  /** The list of a select is always placed here: no button of its own opens it. */
  const byScript = (popup) => !anchors || popup.hasAttribute("data-by-script");
  /** Before it shows: over or under, and where the corner is it grows from. */
  function place(popup, from) {
    const a = from.getBoundingClientRect();
    if (popup.matches(".pd-listbox")) popup.style.minWidth = `${a.width}px`;
    const was = popup.style.cssText;
    popup.style.cssText = `${was};display:block!important;visibility:hidden;position:fixed;inset:0 auto auto 0;margin:0;max-height:none;position-area:none;scale:none`;
    const { offsetWidth: w, offsetHeight: h } = popup;
    // Back to hidden without a transition, or the browser sees it as already there and does not let it grow.
    popup.style.cssText = `${was};transition:none`;
    popup.getBoundingClientRect();
    popup.style.cssText = was;
    const [wide, high] = [root.clientWidth, innerHeight];
    const gap = Number.parseFloat(value(popup, "--_gap")) || 6;
    const edge = popup.matches(".pd-nav-panel") ? 16 : 5;
    const [over, under] = [a.top - gap * 2, high - a.bottom - gap * 2];
    const top =
      popup.dataset.side === "top" ? over >= h || over > under : h > under && over > under;
    put(popup, "data-at", top ? "top" : "bottom");
    const align = popup.dataset.align ?? "end";
    let x =
      align === "start" ? a.left : align === "center" ? a.left + a.width / 2 - w / 2 : a.right - w;
    if (x < 4 && align === "end") x = a.left;
    if (x + w > wide - 4 && align === "start") x = a.right - w;
    x = Math.max(edge, Math.min(x, wide - w - edge));
    popup.style.setProperty("--pd-from", `${Math.round(a.left + a.width / 2 - x)}px`);
    if (!byScript(popup)) return;
    const s = popup.style;
    s.positionArea = "none";
    s.margin = "0";
    s.left = `${x}px`;
    s.top = top ? "auto" : `${a.bottom + gap}px`;
    s.bottom = top ? `${high - a.top + gap}px` : "auto";
    s.right = "auto";
    s.maxHeight = `${Math.max(96, top ? over : under)}px`;
  }
  // Whether the browser's own list may take its time: that is read from the field. Opened with a mouse no line is lit yet, though the
  // browser has the focus on the first one already. So the first press of the arrow lights that line and does not skip it.
  for (const type of ["keydown", "pointerdown"])
    on(
      type,
      (e) => {
        const s = up(e, "select.pd-select");
        if (!s) return;
        if (type === "keydown" && e.target !== s && "fresh" in s.dataset && e.key === "ArrowDown")
          e.preventDefault();
        if (e.target === s) s.toggleAttribute("data-instant", type === "keydown");
        s.toggleAttribute("data-fresh", type === "pointerdown" && e.target === s && !s.value);
      },
      true,
    );
  let following = null;
  const follow = () => following && place(following, opener(following));
  addEventListener("resize", follow);
  addEventListener("scroll", (e) => e.target !== following && follow(), true);

  on(
    "beforetoggle",
    (e) => {
      const p = e.target;
      if (isDialog(p) && e.newState === "open" && innerWidth > root.clientWidth)
        root.style.scrollbarGutter = "stable";
      if (!p.matches(POPUP)) return;
      p.toggleAttribute("data-instant", keys);
      const from = opener(p);
      if (e.newState === "open") delete p.dataset.glides;
      if (e.newState === "open" && from) place(p, from);
      if (e.newState === "open" && p.matches(".pd-nav-panel")) {
        held = keys;
        takeOver(p);
      }
    },
    true,
  );
  on(
    "toggle",
    (e) => {
      const p = e.target;
      const now = e.newState === "open";
      if (isDialog(p) && now) raise();
      if (isDialog(p) && !now && !someDialog()) root.style.scrollbarGutter = "";
      if (!p.matches(POPUP)) return;
      const from = opener(p);
      if (from) put(from, "aria-expanded", String(now));
      if (byScript(p)) following = now ? p : null;
      if (!now) delete p.dataset.givesWay;
      if (now && p.matches(".pd-menu")) enter(p);
      else if (
        now &&
        p.matches(".pd-popover:not(.pd-nav-panel)") &&
        !p.contains(document.activeElement)
      )
        (p.querySelector(CAN) ?? p).focus({ preventScroll: true });
    },
    true,
  );
  // A dialog that closes takes its place in the toggle too late for some browsers.
  on(
    "close",
    (e) => isDialog(e.target) && !someDialog() && (root.style.scrollbarGutter = ""),
    true,
  );

  // ---- Moving through lines with the keys: arrows, Home, End and the first letters
  let typed = "";
  let forget;
  function step(e, all, at, along = "y") {
    const [back, next] = along === "y" ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
    const n = all.length;
    if (!n) return null;
    if (e.key === next) return all[(at + 1) % n];
    if (e.key === back) return all[at < 0 ? n - 1 : (at - 1 + n) % n];
    if (e.key === "Home") return all[0];
    if (e.key === "End") return all[n - 1];
    if (
      along !== "y" ||
      e.key.length > 1 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      (e.key === " " && !typed)
    )
      return null;
    clearTimeout(forget);
    forget = setTimeout(() => (typed = ""), 600);
    typed += e.key.toLowerCase();
    // The same letter again goes to the next line that begins with it.
    const same = typed === (typed[0] ?? "").repeat(typed.length);
    const word = same ? typed[0] : typed;
    const begin = same ? at + 1 : Math.max(at, 0);
    return (
      [...all.slice(begin), ...all.slice(0, begin)].find((x) =>
        x.textContent.trim().toLowerCase().startsWith(word),
      ) ?? null
    );
  }

  // ---- Menus
  const lines = (m) => [...m.querySelectorAll(".pd-menu-item")].filter((i) => !off(i));
  let last = "";
  function setMenu(m) {
    give(m, "role", "menu");
    give(m, "tabindex", "-1");
    for (const i of m.querySelectorAll(".pd-menu-item")) {
      give(i, "role", i.hasAttribute("aria-checked") ? "menuitemcheckbox" : "menuitem");
      give(i, "tabindex", "-1");
    }
    for (const l of m.querySelectorAll(".pd-menu-line")) give(l, "role", "separator");
    for (const b of document.querySelectorAll(`[popovertarget="${CSS.escape(m.id)}"]`)) {
      give(b, "aria-haspopup", "menu");
      put(b, "aria-expanded", String(m.matches(":popover-open") && opener(m) === b));
      if (!m.hasAttribute("aria-label")) give(m, "aria-labelledby", idOf(b));
    }
  }
  function enter(m) {
    const all = lines(m);
    ((keys && (last === "ArrowUp" ? all.at(-1) : all[0])) || m).focus({ preventScroll: true });
  }
  on("keydown", (e) => {
    last = e.key;
    const b = up(e, '[popovertarget][aria-haspopup="menu"]');
    if (b && ["ArrowDown", "ArrowUp"].includes(e.key) && !off(b)) {
      e.preventDefault();
      b.click();
      return;
    }
    const m = up(e, ".pd-menu");
    if (!m) return;
    if (e.key === "Tab") return m.hidePopover();
    const all = lines(m);
    const to = step(e, all, all.indexOf(document.activeElement));
    if (to) {
      e.preventDefault();
      to.focus();
    }
  });
  on("pointermove", (e) => {
    const i = e.pointerType === "mouse" && up(e, ".pd-menu-item, .pd-option");
    if (i && i !== document.activeElement && !off(i)) i.focus({ preventScroll: true });
  });
  // One ground for all lines, that goes to the one with the focus. The keys do not wait for it.
  on("focusin", (e) => {
    const box = up(e, ".pd-menu, .pd-listbox");
    if (!box) return;
    const i = up(e, ".pd-menu-item, .pd-option");
    if (!i) return delete box.dataset.glides;
    box.toggleAttribute("data-still", keys || !("glides" in box.dataset));
    let y = i.offsetTop;
    for (let p = i.offsetParent; p && p !== box; p = p.offsetParent) y += p.offsetTop;
    box.style.setProperty("--pd-y", `${y}px`);
    box.style.setProperty("--pd-h", `${i.offsetHeight}px`);
    box.dataset.glides = i.dataset.variant === "destructive" ? "danger" : "";
  });
  on("pointerout", (e) => {
    const i = up(e, ".pd-menu-item, .pd-option");
    const to = e.relatedTarget?.closest?.(".pd-menu-item, .pd-option");
    // To the next line the focus goes straight, so the ground can glide there.
    if (i && i === document.activeElement && (!to || off(to)))
      i.closest(POPUP)?.focus({ preventScroll: true });
  });
  on("click", (e) => {
    const i = up(e, ".pd-menu-item");
    const m = i?.closest(".pd-menu");
    if (!m) return;
    const role = i.getAttribute("role");
    if (role === "menuitemcheckbox") {
      const now = i.getAttribute("aria-checked") !== "true";
      put(i, "aria-checked", String(now));
      tell(i, "pd:change", { checked: now });
    } else if (role === "menuitemradio") {
      const group = i.closest('[role="group"]') ?? m;
      for (const r of group.querySelectorAll('[role="menuitemradio"]'))
        put(r, "aria-checked", String(r === i));
      tell(i, "pd:change", { value: i.value });
    } else m.hidePopover();
  });

  // ---- Popovers and the panels of a nav
  function setPopover(p) {
    if (!p.matches(".pd-nav-panel")) {
      give(p, "role", "dialog");
      give(p, "tabindex", "-1");
      const title = p.querySelector(".pd-popover-title");
      if (title && !p.hasAttribute("aria-label")) give(p, "aria-labelledby", idOf(title));
    }
    for (const b of document.querySelectorAll(`[popovertarget="${CSS.escape(p.id)}"]`))
      put(b, "aria-expanded", String(p.matches(":popover-open") && opener(p) === b));
  }
  /** The next panel of a nav comes from where the last one stands, and grows from its size. */
  function takeOver(p) {
    const nav = opener(p)?.closest(".pd-nav");
    const old = [...(nav?.querySelectorAll(".pd-nav-panel:popover-open") ?? [])].find(
      (x) => x !== p,
    );
    if (!old) return;
    const was = old.getBoundingClientRect();
    old.dataset.givesWay = "";
    p.dataset.instant = "";
    requestAnimationFrame(() => {
      const now = p.getBoundingClientRect();
      const px = (n) => `${n}px`;
      play(p, {
        transform: [`translateX(${was.left - now.left}px)`, "none"],
        width: [px(was.width), px(now.width)],
        height: [px(was.height), px(now.height)],
      });
      const far = number(p, "--m-slide") * (was.left < now.left ? 1 : -1);
      for (const inside of p.children)
        play(inside, { opacity: [0, 1], transform: [`translateX(${far}px)`, "none"] }, "--m-pop");
    });
  }
  // A mouse opens a panel by going there. It has a moment to get from the word to the panel.
  let hover;
  let hovered = -1000;
  // One that the keys opened stays while the mouse only lies somewhere. A page that scrolls also tells where the mouse is.
  let held = false;
  on("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const b = up(e, ".pd-nav-link[popovertarget]");
    const p = byId(b?.getAttribute("popovertarget"));
    if (up(e, ".pd-nav-panel")) {
      held = false;
      return clearTimeout(hover);
    }
    const shown = document.querySelector(".pd-nav-panel:popover-open");
    if (!b && (!shown || held)) return clearTimeout(hover);
    if (p && p === shown) return clearTimeout(hover);
    clearTimeout(hover);
    hover = setTimeout(
      () => {
        keys = false;
        if (!p) return shown?.isConnected && shown.hidePopover();
        openers.set(p, b);
        hovered = performance.now();
        if (!p.matches(":popover-open")) p.showPopover(from(p));
      },
      p ? 50 : 200,
    );
  });
  on(
    "click",
    (e) => {
      clearTimeout(hover);
      // Who presses the word as the panel comes up by itself does not want to close it.
      if (up(e, ".pd-nav-link[popovertarget]") && performance.now() - hovered < 500)
        e.preventDefault();
      if (up(e, ".pd-nav-panel a[href]")) up(e, ".pd-nav-panel").hidePopover();
    },
    true,
  );

  // ---- The mark of the page you are on, in a pagination and a sidebar, goes to the next one when the page does not load anew
  const marks = new WeakMap();
  function setMark(box) {
    const old = marks.get(box);
    const el = box.querySelector('[aria-current="page"]');
    if (!el?.offsetParent) return marks.delete(box);
    const now = { el, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth };
    marks.set(box, now);
    if (!old || (old.x === now.x && old.y === now.y)) return;
    const flat = box.matches(".pd-pages");
    const way = { translate: [`${old.x - now.x}px ${old.y - now.y}px`, "0 0"] };
    if (flat) way.width = [`${old.w}px`, `${now.w}px`];
    for (const pseudoElement of flat ? ["::before"] : ["::before", "::after"])
      play(el, way, "--m-glide", "--ease-mark", { pseudoElement });
  }

  // ---- The sidebar: wide it folds to a row of pictures and stays so, on a phone it opens over the page
  const SIDE = "paradise-sidebar";
  const wide = matchMedia("(width >= 48rem)");
  const fold = (narrow) => {
    if (narrow) root.dataset.sidebar = "narrow";
    else delete root.dataset.sidebar;
  };
  try {
    if (!root.dataset.sidebar) fold(localStorage.getItem(SIDE) === "narrow");
  } catch {
    // A private window keeps nothing.
  }
  function setSide(side) {
    setMark(side);
    const open = wide.matches ? !root.dataset.sidebar : side.matches(":popover-open");
    for (const b of document.querySelectorAll("[data-pd-sidebar]"))
      put(b, "aria-expanded", String(open));
  }
  const sides = () => document.querySelectorAll(".pd-sidebar").forEach(setSide);
  wide.addEventListener("change", () => {
    for (const s of document.querySelectorAll(".pd-sidebar:popover-open")) s.hidePopover();
    sides();
  });
  // The page is laid out once, for the new width, and then glides there over the sidebar.
  function turnSide(shell) {
    const page = shell?.querySelector(":scope > .pd-shell-page");
    const from = page ? page.getBoundingClientRect().left : 0;
    for (const a of page?.getAnimations() ?? []) a.cancel();
    fold(!root.dataset.sidebar);
    try {
      localStorage.setItem(SIDE, root.dataset.sidebar ?? "wide");
    } catch {
      // It still folds.
    }
    sides();
    if (!page) return;
    const to = page.getBoundingClientRect().left;
    const run = play(page, { transform: [`translateX(${from - to}px)`, "none"] });
    if (!run) return;
    shell.style.setProperty("--pd-floor", `${Math.max(from, to)}px`);
    shell.dataset.moving = "";
    run.onfinish = () => delete shell.dataset.moving;
  }
  on(
    "click",
    (e) => {
      const b = up(e, "[data-pd-sidebar]");
      if (b && wide.matches) {
        e.preventDefault();
        turnSide(document.querySelector(".pd-shell"));
      }
      if (up(e, ".pd-sidebar a[href]")) close(up(e, ".pd-sidebar"));
    },
    true,
  );
  const onSide = (e) => {
    const s = e.target;
    if (!s.matches(".pd-sidebar")) return;
    const now = e.newState === "open";
    // Over the page it holds the keys as a drawer does. Before it goes the page wakes up, or the focus could not go back.
    if (e.type === "beforetoggle" || now)
      for (const x of s.parentElement.children) if (x !== s) x.inert = now;
    if (e.type === "beforetoggle") return;
    setSide(s);
    if (now) (s.querySelector('[aria-current="page"]') ?? s.querySelector(CAN))?.focus();
  };
  on("beforetoggle", onSide, true);
  on("toggle", onSide, true);

  // ---- A finger swipes away what came from the side: drawers, the sidebar of a phone, toasts
  let swipe = null;
  on("pointerdown", (e) => {
    const box = up(e, ".pd-drawer, .pd-sidebar:popover-open, .pd-toast");
    if (!box || !e.isPrimary || (e.pointerType === "mouse" && !box.matches(".pd-toast"))) return;
    if (up(e, "input, textarea, select, .pd-table-box")) return;
    const side = box.matches(".pd-sidebar") ? "left" : (box.dataset.side ?? "right");
    swipe = {
      box,
      side,
      x: e.clientX,
      y: e.clientY,
      at: 0,
      last: e.timeStamp,
      speed: 0,
      on: false,
    };
  });
  on("pointermove", (e) => {
    if (!swipe || !e.isPrimary) return;
    const [dx, dy] = [e.clientX - swipe.x, e.clientY - swipe.y];
    const { box, side } = swipe;
    const down = side === "bottom";
    const at = down ? dy : side === "left" ? -dx : dx;
    if (!swipe.on) {
      if (Math.hypot(dx, dy) < 8) return;
      if (at < Math.abs(down ? dx : dy)) return (swipe = null);
      swipe.on = true;
      box.dataset.swiping = "";
      box.setPointerCapture?.(e.pointerId);
    }
    swipe.speed = (at - swipe.at) / Math.max(1, e.timeStamp - swipe.last);
    Object.assign(swipe, { at, last: e.timeStamp });
    const far = Math.max(0, at);
    if (box.matches(".pd-toast")) box.style.setProperty("--pd-dx", `${far}px`);
    else
      box.style.setProperty(
        "--pd-swipe",
        down ? `0 ${far}px` : `${side === "left" ? -far : far}px`,
      );
  });
  const letGo = (e) => {
    const s = swipe;
    swipe = null;
    if (!s?.on) return;
    const { box, at, speed } = s;
    const size = s.side === "bottom" ? box.offsetHeight : box.offsetWidth;
    const goes = e.type === "pointerup" && (at > size / 2 || (speed > 0.4 && at > 20));
    delete box.dataset.swiping;
    // What was pressed on the way is not meant.
    const still = (c) => (c.preventDefault(), c.stopPropagation());
    box.addEventListener("click", still, { capture: true, once: true });
    setTimeout(() => box.removeEventListener("click", still, true));
    if (goes && box.matches(".pd-toast")) return leave(box, "right");
    box.style.removeProperty(box.matches(".pd-toast") ? "--pd-dx" : "--pd-swipe");
    if (goes) close(box);
  };
  on("pointerup", letGo);
  on("pointercancel", letGo);

  // ---- Toasts
  const words = {
    dismiss: "Dismiss",
    messages: "Messages",
    drop: "Let go to add them",
    files: (n) => `${n} files`,
    large: (size) => `Larger than ${size}`,
    pages: "Pages",
    page: (n) => `Page ${n}`,
    of: (n) => `of ${n}`,
    previous: "Previous page",
    next: "Next page",
    count: (from, to, total, noun, n) =>
      n
        ? `${from}\u2013${to} of ${total} ${n === 1 ? noun.replace(/s$/, "") : noun}`
        : `No ${noun}`,
  };
  const ICON = {
    success: "circle-check",
    destructive: "xbox-x",
    warning: "alert-triangle",
    info: "info-circle",
  };
  const MOST = 4;
  let region = null;
  let waiting = [];
  const make = (tag, name, text) => {
    const el = document.createElement(tag);
    if (name) el.className = name;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const raise = () => {
    if (!region?.isConnected || !waiting.length) return;
    // On top of a dialog that has just opened, without coming in once more.
    region.dataset.still = "";
    region.hidePopover();
    region.showPopover();
    requestAnimationFrame(() => delete region.dataset.still);
  };
  function stack() {
    let under = 0;
    region?.style.setProperty("--pd-front", `${waiting[0]?.h ?? 0}px`);
    waiting.forEach((t, i) => {
      const s = t.el.style;
      s.setProperty("--pd-i", i);
      s.setProperty("--pd-h", `${t.h}px`);
      s.setProperty("--pd-under", `${under}px`);
      t.el.toggleAttribute("data-behind", i > 0);
      t.el.toggleAttribute("data-over", i >= MOST);
      under += t.h;
    });
  }
  const measure = (t) => {
    t.el.style.height = "auto";
    t.h = t.el.offsetHeight;
    t.el.style.height = "";
  };
  // Another style, or a narrower window, makes them another height.
  const remeasure = () => {
    waiting.forEach(measure);
    stack();
  };
  on("pd:look", remeasure);
  addEventListener("resize", remeasure);
  const runs = () => !document.hidden && region && !("expanded" in region.dataset);
  const clock = (t) => {
    clearTimeout(t.timer);
    if (!t.time) return;
    if (!runs()) return;
    t.since = performance.now();
    t.timer = setTimeout(() => leave(t.el), t.time);
  };
  const hold = () => {
    for (const t of waiting) {
      clearTimeout(t.timer);
      // A second at least, so nothing leaves under the hand that has just let go of it.
      if (t.time && t.since) t.time = Math.max(1000, t.time - (performance.now() - t.since));
      t.since = 0;
    }
  };
  const expand = (yes) => {
    if (!region || yes === "expanded" in region.dataset) return;
    region.toggleAttribute("data-expanded", yes);
    if (yes) hold();
    else waiting.forEach(clock);
  };
  on("visibilitychange", () => (document.hidden ? hold() : waiting.forEach(clock)));
  function leave(el, way = "") {
    const at = waiting.findIndex((t) => t.el === el);
    if (at < 0) return;
    const [t] = waiting.splice(at, 1);
    clearTimeout(t.timer);
    const had = el.contains(document.activeElement);
    el.dataset.leaving = way;
    stack();
    tell(el, "pd:dismiss", { id: t.id });
    if (had) (waiting[0]?.el ?? t.back)?.focus?.({ preventScroll: true });
    if (!waiting.length) region.removeAttribute("data-expanded");
    setTimeout(
      () => {
        el.remove();
        if (!waiting.length && region?.matches(":popover-open")) region.hidePopover();
      },
      number(el, "--m-box") + 50,
    );
  }
  function fill(t, { title, text, variant, action, time }) {
    const was = t.el.dataset.variant;
    if (variant) t.el.dataset.variant = variant;
    else delete t.el.dataset.variant;
    t.el.role = variant === "destructive" ? "alert" : "status";
    const inside = make("div", "pd-toast-inside");
    const icon =
      variant === "loading" ? make("span", "pd-spinner") : ICON[variant] && make("span", "pd-icon");
    if (icon) {
      icon.ariaHidden = "true";
      if (variant !== "loading") icon.dataset.icon = ICON[variant];
      inside.append(icon);
    }
    const words_ = make("div", "pd-toast-text");
    words_.append(make("p", "", title ?? ""));
    if (text) words_.append(make("p", "", text));
    inside.append(words_);
    if (action) {
      const b = make("button", "pd-button", action.label);
      Object.assign(b.dataset, { variant: "outline", size: "sm" });
      b.type = "button";
      b.addEventListener("click", () => {
        action.run?.();
        leave(t.el);
      });
      inside.append(b);
    }
    const x = make("button", "pd-button");
    Object.assign(x.dataset, { variant: "ghost", size: "icon-sm" });
    Object.assign(x, { type: "button", ariaLabel: words.dismiss });
    const cross = make("span", "pd-icon");
    cross.dataset.icon = "x";
    x.append(cross);
    x.addEventListener("click", () => leave(t.el));
    inside.append(x);
    t.el.replaceChildren(inside);
    t.el.toggleAttribute("data-long", `${title ?? ""}${text ?? ""}`.length > 48);
    measure(t);
    if (icon && was !== undefined && was !== variant)
      play(icon, { opacity: [0, 1], scale: [0.6, 1] }, "--m-pop", "--ease");
    // While something is still going on it stays.
    t.time = time ?? (variant === "loading" ? 0 : 5000);
    stack();
    clock(t);
  }
  function toast(what) {
    const say = typeof what === "string" ? { title: what } : what;
    const known = say.id && waiting.find((t) => t.id === say.id);
    const t = known || { id: say.id ?? `pd-${++count}`, el: make("div", "pd-toast"), h: 0 };
    const start = () => {
      if (t.gone) return;
      if (!known) {
        t.back = document.activeElement;
        t.el.tabIndex = 0;
        region.prepend(t.el);
        waiting.unshift(t);
      }
      fill(t, t.next ?? say);
    };
    if (known) start();
    else if (region?.isConnected && region.matches(":popover-open")) start();
    else {
      if (!region?.isConnected) {
        region?.remove();
        waiting = [];
        region = make("div", "pd-toasts");
        Object.assign(region, { popover: "manual", role: "region", ariaLabel: words.messages });
        region.ariaLive = "polite";
        region.addEventListener("pointerenter", () => expand(true));
        region.addEventListener("pointerleave", () =>
          expand(region.matches(":focus-within") && keys),
        );
        region.addEventListener("focusin", () => keys && expand(true));
        region.addEventListener(
          "focusout",
          (e) => region.contains(e.relatedTarget) || expand(false),
        );
        document.body.append(region);
      }
      region.showPopover();
      // A screen reader hears what comes into a place it knows, so the place has to be there first.
      requestAnimationFrame(start);
    }
    return {
      id: t.id,
      update: (next) => {
        if (t.el.isConnected) fill(t, next);
        else t.next = next;
      },
      close: () => {
        t.gone = true;
        leave(t.el);
      },
    };
  }
  on("keydown", (e) => {
    if (e.key === "F6" && waiting.length && !region.contains(document.activeElement)) {
      e.preventDefault();
      waiting[0].el.focus();
    }
    const t = e.key === "Escape" && up(e, ".pd-toast");
    if (t) leave(t);
  });
  /** What a server wrote into the page. The same words are not said twice, also when Livewire draws the page again. */
  const said = new WeakMap();
  function setToast(el) {
    const { title, variant, text, time, action, href } = el.dataset;
    const say = { title: title ?? el.textContent.trim(), variant, text };
    const key = JSON.stringify(say);
    if (!say.title || said.get(el) === key) return;
    said.set(el, key);
    if (time) say.time = Number(time);
    if (action && href) say.action = { label: action, run: () => location.assign(el.dataset.href) };
    toast(say);
  }

  // ---- Tooltips: one box for all of them. After the first the next ones come at once, and go over from the last
  let tip = null;
  let tipped = null;
  let soon;
  let left = Number.NEGATIVE_INFINITY;
  const tipOf = (e) => {
    const el = up(e, "[data-tip], .pd-sidebar-item");
    if (!el || el.dataset.tip) return el;
    // Folded, a sidebar has only its pictures.
    return wide.matches && root.dataset.sidebar ? el : null;
  };
  function showTip(el, now) {
    clearTimeout(soon);
    const before = tip?.matches(":popover-open") || performance.now() - left < 120;
    const was = before && tip?.getBoundingClientRect();
    if (!tip?.isConnected) {
      tip = make("div", "pd-tooltip");
      Object.assign(tip, { popover: "manual", role: "tooltip", id: "pd-tooltip" });
      document.body.append(tip);
    }
    const item = el.matches(".pd-sidebar-item");
    const text = el.dataset.tip || el.querySelector("span:not(.pd-icon, .pd-badge)")?.textContent;
    tip.replaceChildren(text ?? "");
    if (el.dataset.tipKeys) tip.append(make("kbd", "", el.dataset.tipKeys));
    tip.toggleAttribute("data-instant", now || before);
    if (tip.matches(":popover-open")) tip.hidePopover();
    tip.showPopover();
    tipped = el;
    // Where it has to be, for the time it is still growing: without what the movement adds.
    const [w, h] = [tip.offsetWidth, tip.offsetHeight];
    const a = el.getBoundingClientRect();
    const gap = 8;
    const room = {
      top: a.top - gap - h,
      bottom: innerHeight - a.bottom - gap - h,
      left: a.left - gap - w,
      right: root.clientWidth - a.right - gap - w,
    };
    const other = { top: "bottom", bottom: "top", left: "right", right: "left" };
    let side = el.dataset.tipSide ?? (item ? "right" : "top");
    if (room[side] < 5 && room[other[side]] > room[side]) side = other[side];
    const flat = side === "left" || side === "right";
    const keep = (v, most) => Math.max(5, Math.min(v, most - 5));
    const x = flat
      ? side === "left"
        ? a.left - gap - w
        : a.right + gap
      : keep(a.left + a.width / 2 - w / 2, root.clientWidth - w);
    const y = flat
      ? keep(a.top + a.height / 2 - h / 2, innerHeight - h)
      : side === "top"
        ? a.top - gap - h
        : a.bottom + gap;
    Object.assign(tip.style, {
      left: `${x}px`,
      top: `${y}px`,
      transformOrigin: flat
        ? `${side === "left" ? w + gap : -gap}px ${a.top + a.height / 2 - y}px`
        : `${a.left + a.width / 2 - x}px ${side === "top" ? h + gap : -gap}px`,
    });
    if (text && (el.ariaLabel ?? el.textContent).trim() !== text) link(el, tip);
    if (!was || now) return;
    const [dx, dy] = [was.left - x, was.top - y];
    // Only along the row or the column they stand in, never across what is between them.
    if (Math.min(Math.abs(dx), Math.abs(dy)) < 12 && Math.abs(dx) + Math.abs(dy) < 500)
      play(tip, { translate: [`${dx}px ${dy}px`, "0 0"] }, "--m-glide", "--ease-glide", {
        times: 0.7,
      });
  }
  function hideTip() {
    clearTimeout(soon);
    if (!tipped) return;
    if (tipped.getAttribute("aria-describedby")?.includes("pd-tooltip")) link(tipped, tip, false);
    tipped = null;
    left = performance.now();
    if (tip.isConnected && tip.matches(":popover-open")) tip.hidePopover();
  }
  on("pointerover", (e) => {
    const el = e.pointerType === "mouse" && tipOf(e);
    if (!el || el === tipped || e.buttons) return;
    clearTimeout(soon);
    const quick = tipped || performance.now() - left < 120;
    if (tipped) hideTip();
    soon = setTimeout(() => el.isConnected && showTip(el), quick ? 0 : 350);
  });
  on("pointerout", (e) => {
    const el = tipOf(e);
    if (!el || el.contains(e.relatedTarget)) return;
    if (el === tipped) hideTip();
    else clearTimeout(soon);
  });
  on("focusin", (e) => {
    const el = keys && tipOf(e);
    if (!el || el === tipped) return;
    hideTip();
    showTip(el, true);
  });
  on("focusout", (e) => tipOf(e) === tipped && hideTip());
  on("pointerdown", hideTip, true);
  // One that is still to come finds its button where it is by then.
  addEventListener("scroll", () => tipped && hideTip(), true);
  on("keydown", (e) => e.key === "Escape" && hideTip(), true);
  /** A button that is only a picture is called what its tooltip says. */
  const setTip = (el) =>
    el.textContent.trim() ||
    el.hasAttribute("aria-labelledby") ||
    give(el, "aria-label", el.dataset.tip);

  // ---- Numbered pages for a list that a script draws: Paradise.pages(box, { page, total, size, noun, go }), anew for every page
  const pageList = (page, pages) => {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, null, pages];
    if (page >= pages - 3) return [1, null, ...[4, 3, 2, 1, 0].map((n) => pages - n)];
    return [1, null, page - 1, page, page + 1, null, pages];
  };
  function pages(box, { page = 1, total = 0, size = 25, noun = "rows", go }) {
    const all = Math.max(1, Math.ceil(total / size));
    const at = Math.min(Math.max(1, page), all);
    const count = box.querySelector(".pd-pagination-count") ?? make("span", "pd-pagination-count");
    const list = box.querySelector(".pd-pages") ?? make("nav", "pd-pages");
    const had = list.contains(document.activeElement) && document.activeElement.ariaLabel;
    const lang = root.lang || "en";
    const n = (x) => x.toLocaleString(lang);
    count.textContent = words.count(
      total && n((at - 1) * size + 1),
      n(Math.min(at * size, total)),
      n(total),
      noun,
      total,
    );
    const button = (label, to, more, inside) => {
      const b = make("button", "pd-button");
      Object.assign(b, { type: "button", ariaLabel: label, onclick: () => to && go?.(to) });
      Object.assign(b.dataset, { variant: "ghost", ...more });
      if (!to) b.setAttribute("aria-disabled", "true");
      b.append(inside);
      return b;
    };
    const arrow = (label, to, name) => {
      const i = make("span", "pd-icon");
      i.dataset.icon = `chevron-${name}`;
      return button(label, to, { size: "icon-sm" }, i);
    };
    const numbers = pageList(at, all).map((p) => {
      if (!p) {
        const gap = make("span", "pd-page-gap", "\u2026");
        gap.ariaHidden = "true";
        return gap;
      }
      const b = button(words.page(p), p, { size: "sm" }, String(p));
      b.classList.add("pd-page");
      if (p === at) b.setAttribute("aria-current", "page");
      return b;
    });
    give(list, "aria-label", words.pages);
    box.classList.add("pd-pagination");
    list.replaceChildren(
      arrow(words.previous, at > 1 && at - 1, "left"),
      ...numbers,
      make("span", "pd-page-count", words.of(all)),
      arrow(words.next, at < all && at + 1, "right"),
    );
    if (!list.isConnected) box.replaceChildren(count, list);
    // The one that was pressed keeps the focus, or the page it led to when it leads nowhere now.
    if (had)
      (
        [...list.children].find((b) => b.ariaLabel === had && !off(b)) ??
        list.querySelector("[aria-current]")
      ).focus({ focusVisible: keys, preventScroll: true });
  }

  // ---- Small things
  /** News that someone has read: its room closes, and the focus goes on to what comes next. */
  on("click", (e) => {
    const b = up(e, "[data-pd-dismiss]");
    // Laravel writes an attribute without a value as data-pd-dismiss="data-pd-dismiss", and React as "true".
    const what = b?.dataset.pdDismiss.replace(/^(data-pd-dismiss|true)$/, "");
    const box = b?.closest(what || ".pd-alert");
    if (!box || !tell(box, "pd:dismiss")) return;
    if (box.contains(document.activeElement)) {
      const all = [...document.querySelectorAll(CAN)].filter(
        (x) => !box.contains(x) && x.checkVisibility?.() !== false && !x.closest("[inert]"),
      );
      const next = (x) => box.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING;
      (all.find(next) ?? all.at(-1))?.focus({ preventScroll: true });
    }
    const now = getComputedStyle(box);
    const gap = Number.parseFloat(getComputedStyle(box.parentElement).rowGap) || 0;
    const shut = { height: "0px", marginBottom: `${-gap}px`, opacity: 0 };
    const full = { height: `${box.offsetHeight}px`, marginBottom: now.marginBottom, opacity: 1 };
    for (const k of [
      "paddingTop",
      "paddingBottom",
      "borderTopWidth",
      "borderBottomWidth",
      "marginTop",
    ]) {
      full[k] = now[k];
      shut[k] = "0px";
    }
    box.inert = true;
    box.dataset.moving = "";
    const run = play(box, [full, shut], "--m-glide", "--ease-glide", { times: 0.75 });
    if (!run) return box.remove();
    run.onfinish = run.oncancel = () => box.remove();
  });
  const setProgress = (p) => {
    const [at, min, max] = ["now", "min", "max"].map((k) => p.getAttribute(`aria-value${k}`));
    if (at === null) return p.style.removeProperty("--pd-value");
    const from = Number(min ?? 0);
    const part = ((Number(at) - from) / (Number(max ?? 100) - from)) * 100;
    p.style.setProperty("--pd-value", Math.max(0, Math.min(100, part)));
  };
  const size = (n) =>
    n < 1e6 ? `${Math.max(1, Math.round(n / 1000))} KB` : `${Number((n / 1e6).toFixed(1))} MB`;
  /** The names of what was chosen stand where the question stood. */
  function setFile(box) {
    const [input, title] = [box.querySelector("input"), box.querySelector(".pd-file-title")];
    if (!input || !title) return;
    title.dataset.was ??= title.textContent;
    const n = input.files.length;
    title.textContent =
      "over" in box.dataset
        ? words.drop
        : n > 1
          ? words.files(n)
          : (input.files[0]?.name ?? title.dataset.was);
  }
  on("change", (e) => {
    const box = up(e, ".pd-file");
    if (!box) return;
    const most = Number(e.target.dataset.maxSize);
    const large = most && [...e.target.files].some((f) => f.size > most);
    e.target.setCustomValidity(large ? words.large(size(most)) : "");
    delete box.dataset.over;
    setFile(box);
    if (large) e.target.checkValidity();
  });
  for (const type of ["dragenter", "dragover", "dragleave", "drop"])
    on(type, (e) => {
      const box = up(e, ".pd-file");
      if (!box || box.querySelector("input:disabled")) return;
      const over = type !== "drop" && !(type === "dragleave" && !box.contains(e.relatedTarget));
      if (over === "over" in box.dataset) return;
      box.toggleAttribute("data-over", over);
      setFile(box);
    });
  on("reset", (e) =>
    setTimeout(() => {
      for (const box of e.target.querySelectorAll(".pd-file")) setFile(box);
    }),
  );
  /** All of them, some of them or none: a checkbox over others follows them, and they follow it. data-all="name of the others". */
  const under = (all) => [
    ...(all.form ?? document).querySelectorAll(
      `input[type="checkbox"][name="${CSS.escape(all.dataset.all)}"]:not(:disabled)`,
    ),
  ];
  function setAll(all) {
    const each = under(all);
    const n = each.filter((x) => x.checked).length;
    all.checked = n > 0 && n === each.length;
    all.indeterminate = n > 0 && n < each.length;
  }
  on("change", (e) => {
    if (!e.target.matches?.('input[type="checkbox"]')) return;
    if (e.target.dataset.all)
      for (const x of under(e.target)) {
        if (x.checked === e.target.checked) continue;
        x.checked = e.target.checked;
        x.dispatchEvent(new Event("input", { bubbles: true }));
        x.dispatchEvent(new Event("change", { bubbles: true }));
      }
    for (const all of document.querySelectorAll("input[data-all]")) setAll(all);
  });
  // A browser that does not know field-sizing: the script lets the box grow with what is typed.
  if (!CSS.supports("field-sizing", "content"))
    on("input", (e) => {
      const t = up(e, ".pd-textarea");
      if (!t) return;
      t.style.height = "auto";
      t.style.height = `${t.scrollHeight + t.offsetHeight - t.clientHeight}px`;
    });

  // ---- Tabs: arrows move, Enter chooses. The mark goes from the last tab to the next
  const chosen = new WeakMap();
  const tabs = (list) => [...list.querySelectorAll(".pd-tab")];
  const isOn = (t) => t.getAttribute("aria-selected") === "true";
  function showTab(list, tab, move) {
    const all = tabs(list);
    const old = all.find(isOn);
    // Before the mark leaves the old tab: where it is on the screen and how wide, also in the middle of a move.
    const mark = old && move && getComputedStyle(old, "::before");
    const x = mark && old.offsetLeft + (Number.parseFloat(mark.translate) || 0);
    const w = mark && Number.parseFloat(mark.width);
    const from = all.indexOf(tab) < all.indexOf(old) ? "left" : "right";
    for (const t of all) {
      const now = t === tab;
      put(t, "aria-selected", String(now));
      put(t, "tabindex", now ? "0" : "-1");
      const panel = byId(t.getAttribute("aria-controls"));
      if (!panel || panel.hidden !== now) continue;
      if (now && mark) panel.dataset.from = from;
      panel.hidden = !now;
    }
    chosen.set(list, tab);
    if (!mark || old === tab) return;
    const now = Number.parseFloat(getComputedStyle(tab, "::before").width);
    play(
      tab,
      { translate: [`${x - tab.offsetLeft}px 0`, "0 0"], width: [`${w}px`, `${now}px`] },
      "--m-glide",
      "--ease-mark",
      { pseudoElement: "::before" },
    );
  }
  /** On which side a list goes on, so that side can fade. */
  const showMore = (list) => {
    const at = Math.abs(list.scrollLeft);
    list.toggleAttribute("data-before", at > 1);
    list.toggleAttribute("data-after", list.scrollWidth - list.clientWidth - at > 1);
  };
  const widths =
    "ResizeObserver" in window &&
    new ResizeObserver((all) =>
      new Set(all.map((e) => e.target.closest(".pd-tabs-list"))).forEach((l) => l && showMore(l)),
    );
  on("scroll", (e) => e.target.matches?.(".pd-tabs-list") && showMore(e.target), true);
  function setTabs(list) {
    const all = tabs(list);
    if (widths) for (const e of [list, ...all]) widths.observe(e);
    if (!all.length || !all[0].hasAttribute("aria-controls")) return;
    give(list, "role", "tablist");
    for (const t of all) {
      give(t, "role", "tab");
      if (t.matches("button")) give(t, "type", "button");
      const panel = byId(t.getAttribute("aria-controls"));
      if (!panel) continue;
      give(panel, "role", "tabpanel");
      give(panel, "tabindex", "0");
      give(panel, "aria-labelledby", idOf(t));
    }
    // What somebody chose stays chosen when the server draws the page again.
    const mine = chosen.get(list);
    showTab(
      list,
      (mine?.isConnected && mine) || all.find(isOn) || all.find((t) => !off(t)) || all[0],
    );
  }
  on("click", (e) => {
    const t = up(e, '.pd-tab[role="tab"]');
    const list = t?.closest(".pd-tabs-list");
    if (!list || off(t) || isOn(t)) return;
    showTab(list, t, true);
    t.scrollIntoView({ block: "nearest", inline: "nearest" });
    tell(t, "pd:change", { value: t.value || t.getAttribute("aria-controls") });
  });
  on("keydown", (e) => {
    const t = up(e, '.pd-tab[role="tab"]');
    const list = t?.closest(".pd-tabs-list");
    if (!list) return;
    const all = tabs(list).filter((x) => !off(x));
    const to = step(e, all, all.indexOf(t), "x");
    if (!to) return;
    e.preventDefault();
    to.focus();
  });

  // ---- Fields: the words of an error stand under the field, not in a bubble of the browser
  const CONTROL = "input, select, textarea";
  const errorOf = (c) => c.closest(".pd-field")?.querySelector(".pd-error");
  /** A screen reader reads what is tied to a field even when it is hidden, so an error is tied only while it is one. */
  const link = (c, el, yes = true) => {
    const ids = new Set((c.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean));
    ids[yes ? "add" : "delete"](idOf(el));
    if (ids.size) put(c, "aria-describedby", [...ids].join(" "));
    else c.removeAttribute("aria-describedby");
  };
  const wrong = (c) => c.getAttribute("aria-invalid") === "true";
  /** What each field was the last time. One that the server finds wrong shakes as one that the browser does. */
  const was = new WeakMap();
  const shake = (c) => {
    was.set(c, true);
    const f = c.closest(".pd-field") ?? c;
    const far = number(f, "--m-shake");
    if (far)
      play(
        f,
        { transform: [0, -1, 0.8, -0.5, 0.25, 0].map((k) => `translateX(${far * k}px)`) },
        "--m-box",
        "--none",
        { times: 1.2 },
      );
  };
  function setField(f) {
    const c = f.querySelector(CONTROL);
    if (!c) return;
    const label = f.querySelector(".pd-label");
    if (label?.matches("label") && !label.contains(c)) give(label, "for", idOf(c));
    const [help, error] = [f.querySelector(".pd-help"), errorOf(c)];
    if (help) link(c, help);
    if (error) link(c, error, wrong(c));
    if (wrong(c) && was.get(c) === false) shake(c);
    was.set(c, wrong(c));
  }
  let first = true;
  on(
    "invalid",
    (e) => {
      const c = e.target;
      const error = errorOf(c);
      if (!error) return;
      e.preventDefault();
      if (!error.textContent.trim() || error.dataset.own) {
        error.dataset.own = "1";
        error.textContent = c.validationMessage;
      }
      put(c, "aria-invalid", "true");
      link(c, error);
      if (c.type !== "radio" || first) shake(c);
      if (first) c.focus();
      first = false;
      // Not a microtask: those run between the fields of one form.
      setTimeout(() => (first = true));
    },
    true,
  );
  const again = (e) => {
    const c = e.target;
    if (!c.matches?.(CONTROL) || !wrong(c) || !errorOf(c) || !c.validity.valid) return;
    // Of several with one name all were wrong, and now none is.
    for (const x of c.closest(".pd-field").querySelectorAll(CONTROL)) {
      if (x !== c && x.name !== c.name) continue;
      x.removeAttribute("aria-invalid");
      link(x, errorOf(c), false);
    }
  };
  on("input", again);
  on("change", again);

  // ---- Select where the browser can't style a list: ours, on the same <select>
  const ownList = !CSS.supports("appearance", "base-select");
  let list = null;
  function openList(s) {
    list?.remove();
    list = document.createElement("div");
    list.className = "pd-listbox";
    list.popover = "auto";
    list.role = "listbox";
    list.tabIndex = -1;
    list.id = `pd-${++count}`;
    list.dataset.align = "start";
    list.dataset.byScript = "";
    const name = s.getAttribute("aria-label") ?? s.labels?.[0]?.textContent;
    if (name) list.ariaLabel = name.trim();
    let group = null;
    for (const o of s.options) {
      if (o.hidden) continue;
      if (o.parentElement !== group && o.parentElement.matches("optgroup")) {
        group = o.parentElement;
        const head = document.createElement("div");
        head.className = "pd-option-group";
        head.textContent = group.label;
        list.append(head);
      }
      const line = document.createElement("div");
      line.className = "pd-option";
      line.role = "option";
      line.tabIndex = -1;
      line.textContent = o.label;
      line.dataset.at = o.index;
      line.ariaSelected = String(o.selected);
      if (o.disabled || o.parentElement.disabled) line.ariaDisabled = "true";
      if (o.dataset.note) {
        const note = document.createElement("span");
        note.className = "pd-option-note";
        note.textContent = o.dataset.note;
        line.append(note);
      }
      list.append(line);
    }
    // In a dialog the rest of the page sleeps, so the list goes where the field is.
    s.after(list);
    openers.set(list, s);
    const mine = list;
    list.addEventListener("toggle", (e) => {
      if (e.newState === "open") return;
      mine.remove();
      if (list === mine) list = null;
    });
    list.showPopover();
    // Like the browser's own list: by keys it begins at the first line, by mouse nothing is marked yet.
    const first = keys && list.querySelector(".pd-option:not([aria-disabled])");
    (list.querySelector('[aria-selected="true"]') || first || list).focus();
  }
  function choose(line) {
    const s = openers.get(list);
    const at = Number(line.dataset.at);
    const changed = s.selectedIndex !== at;
    list.hidePopover();
    s.focus();
    if (!changed) return;
    s.selectedIndex = at;
    s.dispatchEvent(new Event("input", { bubbles: true }));
    s.dispatchEvent(new Event("change", { bubbles: true }));
  }
  if (ownList) {
    const field = (e) => {
      const s = up(e, "select.pd-select");
      return s && !s.multiple && !off(s) ? s : null;
    };
    let mouse = false;
    on("pointerdown", (e) => (mouse = e.pointerType === "mouse"), true);
    on("mousedown", (e) => {
      const s = mouse && e.button === 0 && field(e);
      if (!s) return;
      e.preventDefault();
      s.focus();
    });
    on("click", (e) => {
      const s = mouse && field(e);
      if (s) openList(s);
      const line = up(e, ".pd-option");
      if (line && !off(line)) choose(line);
    });
    on("keydown", (e) => {
      const s = field(e);
      if (s && (["Enter", " ", "F4"].includes(e.key) || (e.altKey && e.key.startsWith("Arrow")))) {
        e.preventDefault();
        openList(s);
        return;
      }
      if (!list?.contains(e.target)) return;
      const all = [...list.querySelectorAll(".pd-option")].filter((x) => !off(x));
      if (["Enter", " "].includes(e.key) && !typed && e.target.matches(".pd-option")) {
        e.preventDefault();
        choose(e.target);
      } else if (e.key === "Tab") list.hidePopover();
      else {
        const to = step(e, all, all.indexOf(document.activeElement));
        if (to) {
          e.preventDefault();
          to.focus();
        }
      }
    });
  }

  // ---- Putting names and roles on what is there, and on what comes later
  const SET = [
    [DIALOG, setDialog],
    [".pd-menu[id]", setMenu],
    [
      "[popovertarget]",
      (b) =>
        byId(b.getAttribute("popovertarget"))?.matches(".pd-menu") &&
        setMenu(byId(b.getAttribute("popovertarget"))),
    ],
    [".pd-popover[id]", setPopover],
    [".pd-tabs-list", setTabs],
    [".pd-field", setField],
    [".pd-pages", setMark],
    [".pd-sidebar", setSide],
    [".pd-progress", setProgress],
    ["[data-pd-toast]", setToast],
    ["[data-tip]", setTip],
    ["input[data-all]", setAll],
    [ROOM, setRoom],
  ];
  const ALL = SET.map(([what]) => what).join(",");
  const set = (el) => {
    for (const [what, run] of SET) if (el.matches(what)) run(el);
  };
  const setUp = (from) => {
    if (from !== document) set(from);
    for (const el of from.querySelectorAll(ALL)) set(el);
    if (from.querySelector("[data-pd-look]")) showLook();
  };
  function start() {
    setUp(document);
    new MutationObserver((all) => {
      const again = new Set();
      for (const m of all) {
        if (m.type === "attributes") {
          const near =
            m.target.closest(ALL) ?? byId(m.target.getAttribute("aria-labelledby"))?.closest(ALL);
          if (near) again.add(near);
          continue;
        }
        for (const n of m.addedNodes) if (n instanceof Element) again.add(n);
        // A tab or a line that came or went belongs to the part round it.
        const round = m.target.closest?.(ALL);
        if (round) again.add(round);
      }
      for (const el of again) if (el.isConnected) setUp(el);
    }).observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "open",
        "role",
        "hidden",
        "aria-selected",
        "aria-expanded",
        "aria-labelledby",
        "aria-describedby",
        "aria-invalid",
        "aria-current",
        "aria-valuenow",
      ],
    });
  }
  if (document.readyState === "loading") on("DOMContentLoaded", start);
  else start();

  // ---- Pages that change without loading
  const back = () => {
    wear(saved());
    sides();
    showLook();
  };
  for (const type of ["livewire:navigated", "turbo:load"]) on(type, back);
  // Turbo keeps a picture of the page it leaves. Nothing may be open in it.
  on("turbo:before-cache", () => {
    for (const el of document.querySelectorAll("dialog[open], :popover-open")) close(el);
    for (const el of document.querySelectorAll("[data-pd-toast], .pd-toasts, .pd-tooltip"))
      el.remove();
  });
  addEventListener("storage", (e) => e.key === KEY && back());
  // From Livewire: $this->dispatch('pd:open', id: 'new-order')
  addEventListener("pd:open", (e) => open(e.detail?.id));
  addEventListener("pd:close", (e) => close(e.detail?.id));
  addEventListener("pd:toast", (e) => toast(e.detail));

  window.Paradise = { open, close, look, wearing, toast, pages, words };
})();
