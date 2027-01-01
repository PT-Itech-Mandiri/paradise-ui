// Chat composer, reactions, notification list and upload dock. build.ts puts this inside the core's closure.
Object.assign(words, {
  notSent: "Not sent. Try again.",
  removeFile: (name) => `Remove ${name}`,
  unreadLines: (n) => (n ? `${n} unread` : "All read"),
  unread: "Unread",
  markRead: (title) => `Mark ${title} as read`,
  markUnread: (title) => `Mark ${title} as unread`,
  today: "Today",
  yesterday: "Yesterday",
  noDate: "No date",
  jobs: (open, failed, done) =>
    [open && `${open} in progress`, failed && `${failed} failed`, done && `${done} done`]
      .filter(Boolean)
      .join(", ") || "Nothing to do",
  jobWaits: "Waiting",
  jobDone: "Done",
  jobFailed: "Failed",
  retryJob: (name) => `Retry ${name}`,
  cancelJob: (name) => `Cancel ${name}`,
  removeJob: (name) => `Remove ${name}`,
});
const text = (el, next) => el.textContent !== next && (el.textContent = next);
const disable = (el, yes) => el.disabled !== yes && (el.disabled = yes);
const picture = (name) => {
  const i = make("span", "pd-icon");
  i.dataset.icon = name;
  i.ariaHidden = "true";
  return i;
};
const key = (more, label, inside) => {
  const b = make("button", `pd-button ${more}`);
  Object.assign(b, { type: "button", ariaLabel: label });
  Object.assign(b.dataset, { variant: "ghost", size: "icon-sm" });
  b.append(inside);
  return b;
};

// ---- What comes makes room and what goes closes it, in a column ("height") or a row ("width")
const moves = new WeakMap();
function resize(el, side, yes, done) {
  const was = moves.get(el);
  const from = was && el.getBoundingClientRect()[side];
  was?.cancel();
  el.dataset.moving = "";
  const gap =
    Number.parseFloat(
      getComputedStyle(el.parentElement)[`${side === "width" ? "column" : "row"}Gap`],
    ) || 0;
  const end = side === "width" ? "marginRight" : "marginBottom";
  const full = { [side]: `${el.getBoundingClientRect()[side]}px`, [end]: "0px", opacity: 1 };
  const shut = { [side]: "0px", [end]: `${-gap}px`, opacity: 0 };
  if (side === "width")
    Object.assign(shut, {
      paddingLeft: 0,
      paddingRight: 0,
      borderLeftWidth: 0,
      borderRightWidth: 0,
    });
  else
    Object.assign(shut, {
      paddingTop: 0,
      paddingBottom: 0,
      borderTopWidth: 0,
      borderBottomWidth: 0,
    });
  const begin = yes ? (from ? { ...full, [side]: `${from}px` } : shut) : full;
  const run = play(el, [begin, yes ? full : shut], "--m-glide", "--ease-glide", {
    times: yes ? 1 : 0.75,
  });
  const over = () => {
    moves.delete(el);
    delete el.dataset.moving;
    done?.();
  };
  if (!run) return over();
  moves.set(el, run);
  run.onfinish = over;
}
const enter = (el, side) => resize(el, side, true);
/** It does not count or take the keys any more on its way out. */
function depart(el, side) {
  el.dataset.leaving = "";
  el.inert = true;
  resize(el, side, false, () => el.remove());
}
const revive = (el, side) => {
  delete el.dataset.leaving;
  el.inert = false;
  enter(el, side);
};
/** The keys go on with the one beside what leaves, else where `other` says. */
function handOn(el, beside, other) {
  if (!el.contains(document.activeElement)) return;
  const at = [...el.parentElement.children].filter((x) => x === el || !("leaving" in x.dataset));
  const i = at.indexOf(el);
  const to = [at[i + 1], at[i - 1]].map((x) => (x?.matches(beside) ? x : x?.querySelector(beside)));
  (to.find(Boolean) ?? other)?.focus({ preventScroll: true });
}

// ---- Chat composer: Enter sends, and nothing typed or attached goes until it is known to be taken
const composers = new WeakMap();
const composer = (form) => {
  let c = composers.get(form);
  if (!c) composers.set(form, (c = { files: [], busy: false, sending: false }));
  return c;
};
const boxOf = (form) => form.querySelector(".pd-textarea");
const pickerOf = (form) => form.querySelector('input[type="file"]');
const fileSize = (n) =>
  n < 1000 ? `${n} B` : n < 1e6 ? `${Math.round(n / 1000)} KB` : `${(n / 1e6).toFixed(1)} MB`;
const KINDS = [
  [/\.pdf$/i, "pdf", "file-type-pdf"],
  [/\.(xlsx?|csv)$/i, "sheet", "file-spreadsheet"],
  [/\.(png|jpe?g|webp|gif|svg)$/i, "image", "photo"],
  [/\.(zip|rar|7z)$/i, "zip", "file-zip"],
  [/\.(docx?|txt|md)$/i, "text", "file-text"],
];
function fileLine(form, file) {
  const [, kind, icon] = KINDS.find(([test]) => test.test(file.name)) ?? [null, null, "file"];
  const line = make("div", "pd-file-item");
  if (kind) line.dataset.kind = kind;
  const body = make("div", "pd-file-item-body");
  const name = make("p", "pd-file-item-name", file.name);
  const letters = [...file.name];
  if (letters.length >= 28) {
    const split = make("span", "pd-file-item-split");
    split.title = file.name;
    split.append(
      make("span", "", letters.slice(0, -14).join("")),
      make("span", "", letters.slice(-14).join("")),
    );
    name.replaceChildren(split);
  }
  body.append(name, make("p", "pd-file-item-under", fileSize(file.size)));
  const x = key("pd-chat-remove", words.removeFile(file.name), picture("x"));
  x.onclick = () => {
    const c = composer(form);
    if (c.sending) return;
    const at = c.files.indexOf(file);
    if (at >= 0) c.files.splice(at, 1);
    handOn(line, ".pd-chat-remove", boxOf(form));
    depart(line, "height");
    setComposer(form);
  };
  line.append(picture(icon), body, x);
  return line;
}
function addFiles(form, more, move) {
  const c = composer(form);
  const list = form.querySelector(".pd-chat-files");
  for (const file of more) {
    c.files.push(file);
    if (!list) continue;
    const line = fileLine(form, file);
    list.append(line);
    if (move) enter(line, "height");
  }
}
const emptyOf = (form) => !boxOf(form).value.trim() && !composer(form).files.length;
function setComposer(form) {
  const box = boxOf(form);
  if (!box) return;
  const c = composer(form);
  put(form, "data-ready", "");
  const picker = pickerOf(form);
  if (picker) {
    // Chosen before the script came.
    if (picker.files.length) {
      addFiles(form, picker.files);
      picker.value = "";
    }
    disable(picker, box.disabled);
  }
  const attach = form.querySelector(".pd-chat-attach");
  if (attach) disable(attach, box.disabled || c.sending);
  const send = form.querySelector(".pd-chat-send");
  if (send) {
    if (c.sending) {
      put(send, "aria-busy", "true");
      put(send, "aria-disabled", "true");
    } else if (send.hasAttribute("aria-busy")) {
      send.removeAttribute("aria-busy");
      send.removeAttribute("aria-disabled");
    }
    disable(send, box.disabled || (!c.sending && emptyOf(form)));
  }
  if (box.readOnly !== c.sending) box.readOnly = c.sending;
  for (const x of form.querySelectorAll(".pd-chat-remove"))
    if (x.hidden !== c.sending) x.hidden = c.sending;
}
function say(form, message) {
  const status = form.querySelector(".pd-chat-status");
  if (status) text(status, message);
}
function clear(form) {
  const c = composer(form);
  c.files = [];
  form.querySelector(".pd-chat-files")?.replaceChildren();
  say(form, "");
}
on("input", (e) => {
  const box = up(e, ".pd-chat-composer .pd-textarea");
  if (!box) return;
  say(box.form, "");
  setComposer(box.form);
});
on("click", (e) => {
  const b = up(e, ".pd-chat-attach");
  if (b && !off(b)) pickerOf(b.closest(".pd-chat-composer"))?.click();
});
on("change", (e) => {
  const form = e.target.matches?.('input[type="file"]') && e.target.closest(".pd-chat-composer");
  if (!form) return;
  addFiles(form, e.target.files, true);
  // The same file can be chosen again.
  e.target.value = "";
  setComposer(form);
});
on("keydown", (e) => {
  const box = up(e, ".pd-chat-composer .pd-textarea");
  // 229 is what some browsers say for the Enter that ends a word being put together.
  if (!box || e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229) return;
  if (e.defaultPrevented) return;
  e.preventDefault();
  box.form?.requestSubmit();
});
// What the form sends has the files that are held, whatever the field shows.
on("formdata", (e) => {
  const form = e.target;
  if (!form.matches?.(".pd-chat-composer")) return;
  const name = pickerOf(form)?.name;
  const { files } = composer(form);
  if (!name || !files.length) return;
  e.formData.delete(name);
  for (const file of files) e.formData.append(name, file);
});
on("submit", (e) => {
  const form = e.target;
  if (!form.matches(".pd-chat-composer")) return;
  const box = boxOf(form);
  const c = composer(form);
  if (c.busy || box.disabled || emptyOf(form)) return e.preventDefault();
  say(form, "");
  // Somebody else took the submit, such as wire:submit. The box keeps everything until they reset the form.
  if (e.defaultPrevented) return;
  let work = null;
  const detail = { text: box.value.trim(), files: [...c.files], wait: (p) => (work = p) };
  const mine = !tell(form, "pd:send", detail);
  if (work) {
    e.preventDefault();
    c.busy = c.sending = true;
    setComposer(form);
    Promise.resolve(work).then(
      () => sent(form),
      () => {
        c.busy = c.sending = false;
        say(form, words.notSent);
        setComposer(form);
      },
    );
  } else if (mine) {
    e.preventDefault();
    sent(form);
  } else if (!form.hasAttribute("action") && !form.hasAttribute("method")) {
    // Nobody is there to take it.
    e.preventDefault();
    say(form, words.notSent);
  } else {
    // The browser sends it. Once: a second Enter while the page is on its way does nothing.
    setTimeout(() => !e.defaultPrevented && (c.busy = true));
  }
});
function sent(form) {
  const c = composer(form);
  c.busy = c.sending = false;
  const box = boxOf(form);
  box.value = "";
  box.style.height = "";
  clear(form);
  setComposer(form);
  box.focus();
}
on("reset", (e) => {
  const form = e.target;
  if (!form.matches(".pd-chat-composer")) return;
  composer(form).busy = false;
  clear(form);
  setTimeout(() => setComposer(form));
});
// Back from the next page: it can be sent again.
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  for (const form of document.querySelectorAll(".pd-chat-composer")) composer(form).busy = false;
});

// ---- Reactions: a press adds yours or takes it back, and one with nobody left goes
const keysOf = (box) => [...box.querySelectorAll(".pd-reaction")];
const countOf = (b) => Number(b.querySelector(".pd-reaction-count")?.textContent) || 0;
const mineOf = (b) => b.getAttribute("aria-pressed") === "true";
const pickerFor = (box) =>
  byId(box.querySelector(".pd-reaction-add")?.getAttribute("popovertarget"));
const choiceOf = (box, emoji) =>
  pickerFor(box)?.querySelector(`.pd-reaction-choice[value="${CSS.escape(emoji)}"]`);
const reactionsOf = (box) =>
  keysOf(box)
    .filter((b) => !("leaving" in b.dataset))
    .map((b) => ({ emoji: b.value, count: countOf(b), mine: mineOf(b) }));
function label(box, b) {
  const name = b.dataset.label ?? choiceOf(box, b.value)?.ariaLabel ?? b.value;
  put(b, "aria-label", `${name}, ${countOf(b)}`);
}
function setReactions(box) {
  const mine = new Set(
    reactionsOf(box)
      .filter((r) => r.mine)
      .map((r) => r.emoji),
  );
  for (const c of pickerFor(box)?.querySelectorAll(".pd-reaction-choice") ?? []) {
    put(c, "aria-pressed", String(mine.has(c.value)));
  }
  for (const b of keysOf(box)) label(box, b);
}
function count(b, n) {
  const el = b.querySelector(".pd-reaction-count");
  const way = n < countOf(b) ? -1 : 1;
  el.textContent = n;
  const far = number(el, "--m-slide") * way * 0.45;
  for (const a of el.getAnimations()) a.cancel();
  play(
    el,
    [
      { opacity: 0, transform: `translate(0, ${far}px)` },
      { opacity: 1, transform: "none" },
    ],
    "--m-pop",
    "--ease",
  );
}
function toggleReaction(box, emoji) {
  let b = keysOf(box).find((x) => x.value === emoji);
  if (!b) {
    b = make("button", "pd-button pd-reaction");
    Object.assign(b, { type: "button", value: emoji });
    Object.assign(b.dataset, { variant: "outline", size: "sm" });
    b.setAttribute("aria-pressed", "true");
    const face = make("span", "", emoji);
    const n = make("span", "pd-reaction-count", "1");
    face.ariaHidden = n.ariaHidden = "true";
    b.append(face, n);
    box.querySelector(".pd-reaction-add").before(b);
    enter(b, "width");
  } else if ("leaving" in b.dataset) {
    b.setAttribute("aria-pressed", "true");
    count(b, 1);
    revive(b, "width");
  } else {
    const mine = mineOf(b);
    const n = countOf(b) + (mine ? -1 : 1);
    b.setAttribute("aria-pressed", String(!mine));
    if (n > 0) count(b, n);
    else {
      handOn(b, ".pd-reaction, .pd-reaction-add", box.querySelector(".pd-reaction-add"));
      depart(b, "width");
    }
  }
  setReactions(box);
  const now = reactionsOf(box);
  const r = now.find((x) => x.emoji === emoji);
  tell(box, "pd:change", { emoji, mine: Boolean(r?.mine), count: r?.count ?? 0, reactions: now });
}
on("click", (e) => {
  const b = up(e, ".pd-reaction, .pd-reaction-choice");
  // A key that sends a form leaves the counting to the server.
  if (!b || off(b) || b.type === "submit") return;
  const picker = b.closest(".pd-reaction-picker");
  const box = picker
    ? document.querySelector(`[popovertarget="${CSS.escape(picker.id)}"]`)?.closest(".pd-reactions")
    : b.closest(".pd-reactions");
  if (!box) return;
  toggleReaction(box, b.value);
  picker?.hidePopover();
});

// ---- Notifications: newest first, in groups of one day, in numbered pages
const lists = new WeakMap();
const linesOf = (list) => [...list.querySelectorAll(".pd-notification")];
const timeOf = (li) => {
  const at = Date.parse(li.querySelector("time")?.dateTime ?? "");
  return Number.isNaN(at) ? 0 : at;
};
const dayOf = (ms) => {
  const d = new Date(ms);
  return ms ? `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : "";
};
const titleOf = (li) => li.querySelector(".pd-notification-title")?.textContent.trim() ?? "";
function dayName(ms, now) {
  if (!ms) return words.noDate;
  const noon = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const day = new Date(ms);
  const ago = Math.round((noon(now) - noon(day)) / 864e5);
  if (ago === 0) return words.today;
  if (ago === 1) return words.yesterday;
  const same = day.getFullYear() === now.getFullYear();
  const parts = new Intl.DateTimeFormat(root.lang || "en", {
    ...(same ? { weekday: "long" } : { year: "numeric" }),
    day: "numeric",
    month: "long",
  }).formatToParts(day);
  return (same ? ["weekday", "day", "month"] : ["day", "month", "year"])
    .map((type) => parts.find((p) => p.type === type)?.value)
    .join(" ");
}
function drawLine(li) {
  const read = !li.hasAttribute("data-unread");
  const time = li.querySelector("time");
  const at = timeOf(li);
  if (time && at) {
    const d = new Date(at);
    text(time, [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":"));
  }
  const round = time?.parentElement;
  const said = round?.querySelector(".pd-sr-only");
  if (read) said?.remove();
  else if (round && !said) round.prepend(make("span", "pd-sr-only", `${words.unread} `));
  const b = li.querySelector(".pd-notification-mark");
  if (b) put(b, "aria-label", (read ? words.markUnread : words.markRead)(titleOf(li)));
}
/** The same notice twice, such as one that was queued while offline, is one line. What was read here stays read. */
function single(list, s) {
  const kept = new Map();
  const all = linesOf(list);
  for (const li of all) if (!s.born.has(li)) s.born.set(li, ++s.next);
  for (const li of all.toSorted((a, b) => s.born.get(a) - s.born.get(b))) {
    const id = li.dataset.id;
    if (!id) continue;
    const old = kept.get(id);
    if (old) {
      if (!old.hasAttribute("data-unread")) li.removeAttribute("data-unread");
      old.remove();
    }
    kept.set(id, li);
  }
}
/** Lines are sorted and put under their day. Only what stands wrong is moved, or the watcher would run in circles. */
function order(list) {
  const lines = linesOf(list);
  const sorted = lines.toSorted((a, b) => timeOf(b) - timeOf(a));
  const now = list.dataset.now ? new Date(list.dataset.now) : new Date();
  const days = [];
  for (const li of sorted) {
    const day = dayOf(timeOf(li));
    if (days.at(-1)?.day !== day) days.push({ day, at: timeOf(li), lines: [] });
    days.at(-1).lines.push(li);
  }
  const old = [...list.querySelectorAll(".pd-notification-day")];
  let after =
    list.querySelector(".pd-notification-empty") ?? list.querySelector(".pd-notification-head");
  days.forEach((d, i) => {
    let group = old[i];
    if (!group) {
      group = make("div", "pd-notification-day");
      group.append(make("h3", "pd-notification-date"), make("ul", "pd-notification-items"));
    }
    if (after ? after.nextElementSibling !== group : list.firstElementChild !== group) {
      if (after) after.after(group);
      else list.prepend(group);
    }
    after = group;
    text(group.querySelector(".pd-notification-date"), dayName(d.at, now));
    const ul = group.querySelector(".pd-notification-items");
    d.lines.forEach((li, at) => {
      if (ul.children[at] !== li) ul.insertBefore(li, ul.children[at] ?? null);
    });
  });
  for (const group of old.slice(days.length)) group.remove();
  return sorted;
}
function setNotices(list) {
  let s = lists.get(list);
  if (!s) lists.set(list, (s = { page: 1, born: new WeakMap(), next: 0 }));
  put(list, "data-ready", "");
  single(list, s);
  const had = list.contains(document.activeElement) && document.activeElement;
  const lines = order(list);
  // A line that moved takes the keys along.
  if (had?.isConnected && document.activeElement !== had) had.focus({ preventScroll: true });
  for (const li of lines) drawLine(li);
  const unread = lines.filter((li) => li.hasAttribute("data-unread")).length;
  const count = list.querySelector(".pd-notification-count");
  if (count) text(count, words.unreadLines(unread));
  const every = list.querySelector(".pd-notification-all");
  if (every) {
    if (!unread) put(every, "aria-disabled", "true");
    else if (every.hasAttribute("aria-disabled")) every.removeAttribute("aria-disabled");
  }
  const empty = list.querySelector(".pd-notification-empty");
  if (empty && empty.hidden !== lines.length > 0) empty.hidden = lines.length > 0;
  const size = Number(list.dataset.size ?? 10) || lines.length || 1;
  s.page = Math.max(1, Math.min(s.page, Math.ceil(lines.length / size)));
  lines.forEach((li, i) => {
    const away = Math.floor(i / size) + 1 !== s.page;
    if (li.hidden !== away) li.hidden = away;
  });
  for (const group of list.querySelectorAll(".pd-notification-day")) {
    const away = !group.querySelector(".pd-notification:not([hidden])");
    if (group.hidden !== away) group.hidden = away;
  }
  let pager = list.querySelector(":scope > .pd-pagination");
  if (lines.length <= size) return pager?.remove();
  if (!pager) list.append((pager = make("div", "pd-pagination")));
  const drawn = `${s.page} ${lines.length} ${size}`;
  if (pager.dataset.drawn === drawn) return;
  pager.dataset.drawn = drawn;
  pages(pager, {
    page: s.page,
    total: lines.length,
    size,
    noun: list.dataset.noun ?? "notifications",
    go: (page) => {
      s.page = page;
      setNotices(list);
    },
  });
  // Said apart from the other lists of a page.
  pager
    .querySelector(".pd-pages")
    ?.setAttribute("aria-label", `${words.pages}, ${list.dataset.noun ?? "notifications"}`);
}
function mark(list, lines, read) {
  const change = lines.filter((li) => li.hasAttribute("data-unread") === read);
  if (!change.length) return;
  for (const li of change) li.toggleAttribute("data-unread", !read);
  setNotices(list);
  tell(list, "pd:read", { ids: change.map((li) => li.dataset.id), read });
}
on("click", (e) => {
  const list = up(e, ".pd-notification-list");
  if (!list) return;
  const all = up(e, ".pd-notification-all");
  if (all) return off(all) || mark(list, linesOf(list), true);
  const li = up(e, ".pd-notification");
  if (!li) return;
  if (up(e, ".pd-notification-mark")) mark(list, [li], li.hasAttribute("data-unread"));
  else if (up(e, ".pd-notification-open")) {
    mark(list, [li], true);
    tell(li, "pd:select", { id: li.dataset.id });
  }
});

// ---- Upload dock: the job elements say how far they are; Paradise.upload() writes them
const jobsOf = (dock) => [...dock.querySelectorAll(".pd-upload-job:not([data-leaving])")];
const seenJobs = new WeakMap();
const canOf = (dock) => (dock.dataset.can ?? "").split(/\s+/);
const ACTS = [
  ["retry", "retryJob", "refresh", ["error"]],
  ["cancel", "cancelJob", "x", ["running", "queued"]],
  ["remove", "removeJob", "x", ["done", "error"]],
];
function bar(name) {
  const p = make("div", "pd-progress");
  Object.assign(p, { role: "progressbar", ariaLabel: name });
  p.setAttribute("aria-valuemin", "0");
  p.setAttribute("aria-valuemax", "100");
  const label = make("span", "pd-progress-label", name);
  const shown = make("span", "pd-progress-value");
  label.ariaHidden = shown.ariaHidden = "true";
  p.append(label, shown, make("div", "pd-progress-track"));
  return p;
}
function drawJob(dock, job) {
  const { status = "queued", progress, note, error } = job.dataset;
  const name = job.ariaLabel ?? "";
  give(job, "role", "group");
  let main = job.querySelector(".pd-upload-main");
  if (!main) {
    main = make("div", "pd-upload-main");
    main.append(make("p", "pd-upload-note"));
    job.prepend(main);
  }
  let top = main.querySelector(".pd-progress, .pd-upload-name");
  const under = main.querySelector(".pd-upload-note");
  if (status === "running") {
    const value =
      progress === undefined || progress === "" ? null : Math.round(Number(progress) * 10) / 10;
    const was = top?.getAttribute("aria-valuenow");
    // A bar only ever goes forward: one that starts again from less is a new bar.
    if (!top?.matches(".pd-progress") || (value !== null && was !== null && value < Number(was))) {
      const next = bar(name);
      if (top) top.replaceWith(next);
      else main.prepend(next);
      top = next;
    }
    if (value === null) {
      top.removeAttribute("aria-valuenow");
      top.style.removeProperty("--pd-value");
    } else {
      put(top, "aria-valuenow", String(value));
      top.style.setProperty("--pd-value", Math.max(0, Math.min(100, value)));
    }
    text(top.querySelector(".pd-progress-value"), value === null ? "" : `${Math.round(value)}%`);
  } else if (!top?.matches(".pd-upload-name")) {
    const next = make("p", "pd-upload-name", name);
    if (top) top.replaceWith(next);
    else main.prepend(next);
  }
  const said =
    status === "error"
      ? error || words.jobFailed
      : status === "done"
        ? words.jobDone
        : status === "queued"
          ? words.jobWaits
          : (note ?? "");
  const drawn = `${status} ${said}`;
  if (under.dataset.drawn !== drawn) {
    under.dataset.drawn = drawn;
    under.replaceChildren(...(status === "done" ? [picture("check")] : []), said);
  }
  const want = ACTS.filter(([act, , , when]) => canOf(dock).includes(act) && when.includes(status));
  const have = [...job.querySelectorAll(":scope > .pd-button")];
  if (have.map((b) => b.dataset.act).join() === want.map(([act]) => act).join()) return;
  const had = job.contains(document.activeElement);
  for (const b of have) b.remove();
  for (const [act, label_, icon] of want) {
    const b = key("pd-upload-act", words[label_](name), picture(icon));
    b.dataset.act = act;
    job.append(b);
  }
  if (had)
    (job.querySelector(":scope > .pd-button") ?? dock.querySelector(".pd-upload-toggle"))?.focus({
      preventScroll: true,
    });
}
function setDock(dock) {
  put(dock, "data-ready", "");
  const toggle = dock.querySelector(".pd-upload-toggle");
  const panel = dock.querySelector(".pd-upload-panel");
  if (toggle && panel) {
    give(toggle, "aria-expanded", "true");
    put(toggle, "aria-controls", idOf(panel));
    if (!moves.has(panel)) {
      const away = toggle.getAttribute("aria-expanded") !== "true";
      if (panel.hidden !== away) panel.hidden = away;
    }
  }
  const known = seenJobs.get(dock);
  const jobs = jobsOf(dock);
  for (const job of jobs) {
    drawJob(dock, job);
    if (known && !known.has(job)) enter(job, "height");
  }
  seenJobs.set(dock, new WeakSet(jobs));
  const n = (...status) => jobs.filter((j) => status.includes(j.dataset.status ?? "queued")).length;
  const sum = dock.querySelector(".pd-upload-sum");
  if (sum) text(sum, words.jobs(n("running", "queued"), n("error"), n("done")));
}
const dockOf = (what) => (typeof what === "string" ? byId(what) : what);
const jobOf = (dock, id) =>
  [...dock.querySelectorAll(".pd-upload-job")].find((j) => j.dataset.id === String(id));
function dropJob(dock, job) {
  handOn(job, ".pd-button", dock.querySelector(".pd-upload-toggle"));
  depart(job, "height");
  setDock(dock);
}
/** Adds a job, or changes the one with this id. Without a name a change for a job that is gone brings nothing back. */
api.upload = (what, { id, name, status, progress, note, error }) => {
  const dock = dockOf(what);
  const list = dock?.querySelector(".pd-upload-list");
  if (!list) return;
  let job = jobOf(dock, id);
  if (!job) {
    if (name === undefined) return;
    job = make("div", "pd-upload-job");
    job.dataset.id = id;
    job.dataset.status = status ?? "queued";
    job.ariaLabel = name;
    list.append(job);
  } else if ("leaving" in job.dataset) {
    if (name === undefined) return;
    revive(job, "height");
  }
  if (name !== undefined && job.ariaLabel !== name) {
    job.ariaLabel = name;
    job.querySelector(".pd-upload-main")?.remove();
    for (const b of job.querySelectorAll(":scope > .pd-button")) b.remove();
  }
  for (const [k, v] of Object.entries({ status, progress, note, error })) {
    if (v === undefined) continue;
    if (v === null) delete job.dataset[k];
    else job.dataset[k] = v;
  }
  setDock(dock);
};
api.removeUpload = (what, id) => {
  const dock = dockOf(what);
  const job = dock && jobOf(dock, id);
  if (job && !("leaving" in job.dataset)) dropJob(dock, job);
};
on("click", (e) => {
  const dock = up(e, ".pd-upload-dock");
  if (!dock) return;
  const toggle = up(e, ".pd-upload-toggle");
  const panel = dock.querySelector(".pd-upload-panel");
  if (toggle && panel) {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = false;
    fold(panel, open);
    tell(dock, "pd:change", { open });
    return;
  }
  const b = up(e, ".pd-upload-job > .pd-button");
  if (!b || off(b)) return;
  const job = b.parentElement;
  const act = b.dataset.act;
  // Only taking a finished one out of the list is done here; to stop or try again is yours.
  if (tell(job, `pd:${act}`, { id: job.dataset.id }) && act === "remove") dropJob(dock, job);
});
/** Room that opens or closes: between nothing and what the box is. */
function fold(box, open) {
  const from = moves.get(box) ? box.getBoundingClientRect().height : null;
  moves.get(box)?.cancel();
  const full = box.scrollHeight;
  box.dataset.moving = "";
  const ends = [
    { height: `${from ?? (open ? 0 : full)}px`, opacity: open ? 0 : 1 },
    { height: `${open ? full : 0}px`, opacity: open ? 1 : 0 },
  ];
  const run = play(box, ends);
  const over = () => {
    moves.delete(box);
    delete box.dataset.moving;
    box.hidden = !open;
  };
  if (!run) return over();
  moves.set(box, run);
  run.onfinish = over;
}

SET.push(
  [".pd-chat-composer", setComposer],
  [".pd-reactions", setReactions],
  [".pd-notification-list", setNotices],
  [".pd-upload-dock", setDock],
);
WATCH.push("data-unread", "data-status", "data-progress", "data-note", "data-error", "data-now");
