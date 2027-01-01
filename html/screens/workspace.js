// The workspace: which section is shown, the plan that is saved or thrown away, the notices that wait and the chat.
(() => {
  const $ = (id) => document.getElementById(id);

  // The frame signs in Mira. This screen belongs to the site lead.
  const account = document.querySelector('[popovertarget="account"]');
  if (account) {
    account.setAttribute("aria-label", "Account of Site lead");
    const face = account.querySelector(".pd-avatar");
    face.setAttribute("aria-label", "Site lead, online");
    face.dataset.status = "online";
    face.dataset.tone = String(
      ([..."Site lead"].reduce((n, c) => n + c.codePointAt(0), 0) % 4) + 1,
    );
    face.querySelector(".pd-avatar-letters").textContent = "SL";
    const menu = $("account");
    const name = menu.querySelector(".pd-user-name");
    const email = menu.querySelector(".pd-user-email");
    if (name) name.textContent = "Site lead";
    if (email) email.textContent = "lead@example.com";
  }

  const segments = $("ws-views");
  const keys = [...document.querySelectorAll(".pd-bottom-bar-item[data-view]")];
  function show(view) {
    for (const panel of document.querySelectorAll(".ws-panel"))
      panel.hidden = panel.dataset.panel !== view;
    const radio = segments.querySelector(`input[value="${view}"]`);
    if (!radio.checked) radio.click();
    for (const key of keys)
      key.dataset.view === view
        ? key.setAttribute("aria-current", "page")
        : key.removeAttribute("aria-current");
  }
  segments.addEventListener("change", (e) => show(e.target.value));
  for (const key of keys) key.addEventListener("click", () => show(key.dataset.view));

  // The plan: a moved bar can be saved or put back as it was saved last.
  const bar = $("ws-save");
  const bars = [...document.querySelectorAll(".pd-gantt-bar")];
  const now = () => bars.map((b) => [b.dataset.start, b.dataset.end]);
  let saved = now();
  let wait = 0;
  document.querySelector(".pd-gantt").addEventListener("pd:move", () => {
    clearTimeout(wait);
    Paradise.saveBar(bar, "unsaved");
  });
  bar.addEventListener("pd:save", () => {
    saved = now();
    Paradise.saveBar(bar, "saving");
    wait = setTimeout(() => {
      Paradise.saveBar(bar, "saved");
      wait = setTimeout(() => Paradise.saveBar(bar, "clean"), 900);
    }, 900);
  });
  bar.addEventListener("pd:discard", () => {
    bars.forEach((b, i) => Object.assign(b.dataset, { start: saved[i][0], end: saved[i][1] }));
    Paradise.saveBar(bar, "clean");
  });

  document.querySelector(".pd-month").addEventListener("pd:event", (e) => {
    const line = document.querySelector(`.pd-month-list li[data-id="${e.detail.id}"] span`);
    if (line) Paradise.toast({ title: line.textContent });
  });

  const notices = document.querySelector(".pd-notification-list");
  notices.addEventListener("pd:read", () => {
    const n = notices.querySelectorAll(".pd-notification[data-unread]").length;
    const key = keys.find((k) => k.dataset.view === "news");
    let count = key.querySelector(".pd-bottom-bar-count");
    let said = key.querySelector(":scope > .pd-sr-only");
    if (!n) {
      count?.remove();
      said?.remove();
      return;
    }
    if (!count) {
      count = Object.assign(document.createElement("span"), { className: "pd-bottom-bar-count" });
      key.querySelector(".pd-bottom-bar-icon").append(count);
      said = Object.assign(document.createElement("span"), { className: "pd-sr-only" });
      key.append(said);
    }
    count.textContent = String(n);
    said.textContent = `, ${n} unread`;
  });

  let sent = 0;
  $("ws-composer").addEventListener("pd:send", (e) => {
    // Taken here: nothing is posted, and the box is emptied.
    e.preventDefault();
    const bubble = $("ws-said").content.firstElementChild.cloneNode(true);
    const { text, files } = e.detail;
    bubble.querySelector(".ws-words").textContent = text || files.map((f) => f.name).join(", ");
    // Each picker of reactions needs an id of its own.
    const id = `r-sent-${++sent}`;
    bubble.querySelector(".pd-reaction-picker").id = id;
    bubble.querySelector(".pd-reaction-add").setAttribute("popovertarget", id);
    $("ws-talk").append(bubble);
  });
})();
