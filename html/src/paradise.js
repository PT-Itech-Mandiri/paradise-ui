// Everything listens on the document and keeps its state in the browser (an open <dialog>, an open popover), so parts that
// Livewire, Turbo or htmx put in later work without another call.
(() => {
  "use strict";
  if (window.Paradise) return;
  const root = document.documentElement;
  const byId = (id) => (id ? document.getElementById(id) : null);
  const on = (type, run, how) => document.addEventListener(type, run, how);
  const up = (e, what) => (e.target instanceof Element ? e.target.closest(what) : null);
  const tell = (el, type, detail) => el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));
  const off = (el) => el.matches(':disabled, [aria-disabled="true"]');
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const value = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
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
    if (look.mode) root.classList.toggle("dark", look.mode === "dark");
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

  // ---- Dialogs
  const isDialog = (el) => el instanceof HTMLDialogElement && el.classList.contains("pd-dialog");
  const open = (what) => {
    const d = typeof what === "string" ? byId(what) : what;
    if (d instanceof HTMLDialogElement) d.open || d.showModal();
    else d?.showPopover?.();
  };
  const close = (what) => {
    const d = typeof what === "string" ? byId(what) : what;
    if (d instanceof HTMLDialogElement) d.open && d.close();
    else if (d?.matches(":popover-open")) d.hidePopover();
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
  function setDialog(d) {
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
  }

  // ---- Popovers: next to what opened them, over or under it
  const POPUP = ".pd-menu, .pd-popover, .pd-listbox";
  const openers = new WeakMap();
  const opener = (popup) => {
    const last = openers.get(popup);
    return last?.isConnected ? last : document.querySelector(`[popovertarget="${CSS.escape(popup.id)}"]`);
  };
  on("click", (e) => {
    const b = up(e, "[popovertarget]");
    const p = byId(b?.getAttribute("popovertarget"));
    if (p) openers.set(p, b);
  }, true);
  // Chromium knew position-area some versions before it tied a popup to the button that opens it.
  const anchors = CSS.supports("position-area", "block-end") && !(/Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] < 135);
  /** The list of a select is always placed here: no button of its own opens it. */
  const byScript = (popup) => !anchors || popup.hasAttribute("data-by-script");
  /** Before it shows: over or under, and where the corner is it grows from. */
  function place(popup, from) {
    const a = from.getBoundingClientRect();
    const was = popup.style.cssText;
    popup.style.cssText = `${was};display:block!important;visibility:hidden;position:fixed;inset:0 auto auto 0;margin:0;max-height:none;min-width:${popup.matches(".pd-listbox") ? a.width : 0}px;position-area:none;scale:none`;
    const { offsetWidth: w, offsetHeight: h } = popup;
    // Back to hidden without a transition, or the browser sees it as already there and does not let it grow.
    popup.style.cssText = `${was};transition:none`;
    void popup.offsetWidth;
    popup.style.cssText = was;
    const [wide, high] = [root.clientWidth, innerHeight];
    const under = high - a.bottom - 12;
    const top = popup.dataset.side === "top" ? a.top - 12 >= h || a.top > under : h > under && a.top - 12 > under;
    put(popup, "data-at", top ? "top" : "bottom");
    const align = popup.dataset.align ?? "end";
    let x = align === "start" ? a.left : align === "center" ? a.left + a.width / 2 - w / 2 : a.right - w;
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
  let following = null;
  const follow = () => following && place(following, opener(following));
  addEventListener("resize", follow);
  addEventListener("scroll", (e) => e.target !== following && follow(), true);

  on("beforetoggle", (e) => {
    const p = e.target;
    if (isDialog(p) && e.newState === "open" && innerWidth > root.clientWidth)
      root.style.scrollbarGutter = "stable";
    if (!p.matches(POPUP)) return;
    p.toggleAttribute("data-instant", keys);
    const from = opener(p);
    if (e.newState === "open" && from) place(p, from);
  }, true);
  on("toggle", (e) => {
    const p = e.target;
    const now = e.newState === "open";
    if (isDialog(p) && !now && !document.querySelector(".pd-dialog:modal")) root.style.scrollbarGutter = "";
    if (!p.matches(POPUP)) return;
    const from = opener(p);
    if (from) put(from, "aria-expanded", String(now));
    if (byScript(p)) following = now ? p : null;
    if (now && p.matches(".pd-menu")) enter(p);
  }, true);
  // A dialog that closes takes its place in the toggle too late for some browsers.
  on("close", (e) => isDialog(e.target) && !document.querySelector(".pd-dialog:modal") && (root.style.scrollbarGutter = ""), true);

  // ---- Moving through lines with the keys: arrows, Home, End and the first letters
  let typed = "";
  let typing;
  function step(e, all, at, along = "y") {
    const [back, next] = along === "y" ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
    const n = all.length;
    if (!n) return null;
    if (e.key === next) return all[(at + 1) % n];
    if (e.key === back) return all[at < 0 ? n - 1 : (at - 1 + n) % n];
    if (e.key === "Home") return all[0];
    if (e.key === "End") return all[n - 1];
    if (along !== "y" || e.key.length > 1 || e.ctrlKey || e.metaKey || e.altKey || (e.key === " " && !typed)) return null;
    clearTimeout(typing);
    typing = setTimeout(() => (typed = ""), 600);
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
  on("pointerout", (e) => {
    const i = up(e, ".pd-menu-item, .pd-option");
    if (i && i === document.activeElement && !i.contains(e.relatedTarget))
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
      for (const r of group.querySelectorAll('[role="menuitemradio"]')) put(r, "aria-checked", String(r === i));
      tell(i, "pd:change", { value: i.value });
    } else m.hidePopover();
  });

  // ---- Tabs: arrows move, Enter chooses. The mark goes from the last tab to the next
  const chosen = new WeakMap();
  const tabs = (list) => [...list.querySelectorAll(".pd-tab")];
  const isOn = (t) => t.getAttribute("aria-selected") === "true";
  function showTab(list, tab, move) {
    const old = tabs(list).find(isOn);
    // Before the mark leaves the old tab: where it is on the screen, also in the middle of a move.
    const x = old && move ? old.offsetLeft + (Number.parseFloat(getComputedStyle(old, "::before").translate) || 0) : 0;
    for (const t of tabs(list)) {
      const now = t === tab;
      put(t, "aria-selected", String(now));
      put(t, "tabindex", now ? "0" : "-1");
      const panel = byId(t.getAttribute("aria-controls"));
      if (panel && panel.hidden === now) panel.hidden = !now;
    }
    chosen.set(list, tab);
    if (!old || !move || old === tab || still()) return;
    const time = value(tab, "--t-pop");
    tab.animate(
      { translate: [`${x - tab.offsetLeft}px 0`, "0 0"] },
      {
        duration: Number.parseFloat(time) * (time.endsWith("ms") ? 1 : 1000),
        easing: value(tab, "--ease"),
        pseudoElement: "::before",
      },
    );
  }
  function setTabs(list) {
    const all = tabs(list);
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
    showTab(list, (mine?.isConnected && mine) || all.find(isOn) || all.find((t) => !off(t)) || all[0]);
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
  function setField(f) {
    const c = f.querySelector(CONTROL);
    if (!c) return;
    const label = f.querySelector(".pd-label");
    if (label?.matches("label") && !label.contains(c)) give(label, "for", idOf(c));
    const [help, error] = [f.querySelector(".pd-help"), errorOf(c)];
    if (help) link(c, help);
    if (error) link(c, error, wrong(c));
  }
  let first = true;
  on("invalid", (e) => {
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
    if (first) c.focus();
    first = false;
    // Not a microtask: those run between the fields of one form.
    setTimeout(() => (first = true));
  }, true);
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
    list.style.minWidth = `${s.offsetWidth}px`;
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
    ["[popovertarget]", (b) => byId(b.getAttribute("popovertarget"))?.matches(".pd-menu") && setMenu(byId(b.getAttribute("popovertarget")))],
    [".pd-tabs-list", setTabs],
    [".pd-field", setField],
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
          const near = m.target.closest(ALL) ?? byId(m.target.getAttribute("aria-labelledby"))?.closest(ALL);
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
      attributeFilter: ["open", "role", "hidden", "aria-selected", "aria-expanded", "aria-labelledby", "aria-describedby"],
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
