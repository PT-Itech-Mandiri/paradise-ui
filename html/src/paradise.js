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
    el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));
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
  const ROOM = ".pd-dialog, .pd-field, .pd-room";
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

  // ---- Dialogs
  const isDialog = (el) => el instanceof HTMLDialogElement && el.classList.contains("pd-dialog");
  const open = (what) => {
    const d = typeof what === "string" ? byId(what) : what;
    if (!(d instanceof HTMLDialogElement)) d?.showPopover?.();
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
  let pile = [];
  function setDialog(d) {
    const at = pile.indexOf(d);
    give(d, "closedby", "any");
    const title = d.querySelector(".pd-dialog-title");
    const text = d.querySelector(".pd-dialog-text");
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
    // Where the middle scrolls, the browser gives the focus to that box and not to the first field in it.
    if (
      at < 0 &&
      document.activeElement?.matches(".pd-dialog-body") &&
      d.contains(document.activeElement)
    )
      d.querySelector(
        ".pd-dialog-body :is(input:not([type=hidden]), select, textarea, button, a[href]):not(:disabled)",
      )?.focus();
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
    void popup.offsetWidth;
    popup.style.cssText = was;
    const [wide, high] = [root.clientWidth, innerHeight];
    const under = high - a.bottom - 12;
    const top =
      popup.dataset.side === "top"
        ? a.top - 12 >= h || a.top > under
        : h > under && a.top - 12 > under;
    put(popup, "data-at", top ? "top" : "bottom");
    const align = popup.dataset.align ?? "end";
    let x =
      align === "start" ? a.left : align === "center" ? a.left + a.width / 2 - w / 2 : a.right - w;
    if (x < 4 && align === "end") x = a.left;
    if (x + w > wide - 4 && align === "start") x = a.right - w;
    x = Math.max(4, Math.min(x, wide - w - 4));
    popup.style.setProperty("--pd-from", `${Math.round(a.left + a.width / 2 - x)}px`);
    if (!byScript(popup)) return;
    const s = popup.style;
    s.positionArea = "none";
    s.margin = "0";
    s.left = `${x}px`;
    s.top = top ? "auto" : `${a.bottom + 6}px`;
    s.bottom = top ? `${high - a.top + 6}px` : "auto";
    s.right = "auto";
    s.maxHeight = `${Math.max(96, top ? a.top - 12 : under)}px`;
  }
  // Whether the browser's own list may take its time: that is read from the field.
  for (const type of ["keydown", "pointerdown"])
    on(
      type,
      (e) => up(e, "select.pd-select")?.toggleAttribute("data-instant", type === "keydown"),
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
    },
    true,
  );
  on(
    "toggle",
    (e) => {
      const p = e.target;
      const now = e.newState === "open";
      if (isDialog(p) && !now && !document.querySelector(".pd-dialog:modal"))
        root.style.scrollbarGutter = "";
      if (!p.matches(POPUP)) return;
      const from = opener(p);
      if (from) put(from, "aria-expanded", String(now));
      if (byScript(p)) following = now ? p : null;
      if (now && p.matches(".pd-menu")) enter(p);
    },
    true,
  );
  // A dialog that closes takes its place in the toggle too late for some browsers.
  on(
    "close",
    (e) =>
      isDialog(e.target) &&
      !document.querySelector(".pd-dialog:modal") &&
      (root.style.scrollbarGutter = ""),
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
    const same = [...typed].every((c) => c === typed[0]);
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
      shake(c);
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
    c.removeAttribute("aria-invalid");
    link(c, errorOf(c), false);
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
    [".pd-dialog", setDialog],
    [".pd-menu[id]", setMenu],
    [
      "[popovertarget]",
      (b) =>
        byId(b.getAttribute("popovertarget"))?.matches(".pd-menu") &&
        setMenu(byId(b.getAttribute("popovertarget"))),
    ],
    [".pd-tabs-list", setTabs],
    [".pd-field", setField],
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
      ],
    });
  }
  if (document.readyState === "loading") on("DOMContentLoaded", start);
  else start();

  // ---- Pages that change without loading
  const back = () => {
    wear(saved());
    showLook();
  };
  for (const type of ["livewire:navigated", "turbo:load"]) on(type, back);
  // Turbo keeps a picture of the page it leaves. Nothing may be open in it.
  on("turbo:before-cache", () => {
    for (const el of document.querySelectorAll(".pd-dialog[open], :popover-open")) close(el);
  });
  addEventListener("storage", (e) => e.key === KEY && back());
  // From Livewire: $this->dispatch('pd:open', id: 'new-order')
  addEventListener("pd:open", (e) => open(e.detail?.id));
  addEventListener("pd:close", (e) => close(e.detail?.id));

  window.Paradise = { open, close, look, wearing };
})();
