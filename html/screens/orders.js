// The orders: what is found, which one is open, and what can be done with it.
(() => {
  const $ = (id) => document.getElementById(id);
  const table = document.querySelector(".or-table");
  const body = table.querySelector("tbody");
  const panel = $("order-panel");
  const drawer = $("order-drawer");
  const split = document.querySelector(".or-split");
  const wide = matchMedia("(min-width: 1200px)");
  const all = [...body.rows];
  const idOf = (row) => row.querySelector(".pd-checkbox").value;
  const text = (row, i) => row.cells[i].textContent.trim();
  const order = (row) => ({
    id: idOf(row),
    customer: text(row, 2),
    goods: text(row, 3),
    day: text(row, 4),
    tons: text(row, 5),
    value: text(row, 6),
    state: text(row, 7),
    by: row.querySelector("[data-by]").dataset.by,
  });
  const search = $("order-search");
  const state = $("order-state");
  const by = $("order-by");
  let open = null;

  function filter() {
    const find = search.value.trim().toLowerCase();
    const show = all.filter((row) => {
      if (row.dataset.gone !== undefined) return false;
      const o = order(row);
      return (
        (state.value === "any" || o.state === state.value) &&
        (by.value === "any" || o.by === by.value) &&
        (!find || `${o.id} ${o.customer} ${o.goods}`.toLowerCase().includes(find))
      );
    });
    body.replaceChildren(...show);
    $("search-clear").hidden = !search.value;
  }
  function tags() {
    const list = $("order-tags");
    for (const select of [state, by]) {
      const there = list.querySelector(`[data-of="${select.id}"]`);
      if (select.value === "any") {
        there?.remove();
        continue;
      }
      if (there?.dataset.value === select.value) continue;
      const tag = document.createElement("span");
      tag.className = "pd-tag";
      tag.dataset.of = select.id;
      tag.dataset.value = select.value;
      tag.append(Object.assign(document.createElement("span"), { textContent: select.value }));
      const x = document.createElement("button");
      x.type = "button";
      x.className = "pd-tag-remove";
      x.value = select.value;
      x.setAttribute("aria-label", `Remove ${select.value}`);
      x.innerHTML = '<span class="pd-icon" data-icon="x" aria-hidden="true"></span>';
      tag.append(x);
      there ? there.replaceWith(tag) : list.append(tag);
    }
  }
  function clear() {
    search.value = "";
    state.value = by.value = "any";
    tags();
    filter();
  }

  // One panel, beside the table where there is room and in a drawer where there is not.
  function place() {
    const to = wide.matches ? split.querySelector(".or-side") : $("order-drawer-body");
    if (panel.parentElement !== to) to.append(panel);
    split.toggleAttribute("data-open", wide.matches && open !== null);
    table.toggleAttribute("data-beside", wide.matches && open !== null);
    if (wide.matches || open === null) {
      if (drawer.open) drawer.close();
    } else if (!drawer.open) drawer.showModal();
  }
  function show(id) {
    open = id;
    const row = all.find((r) => idOf(r) === id);
    for (const r of all) r.toggleAttribute("data-active", r === row);
    if (row) fill(order(row));
    place();
  }
  function fill(o) {
    for (const key of ["id", "customer", "goods", "day", "value"])
      $(`p-${key}`).textContent = o[key];
    $("p-tons").textContent = `${o.tons} t`;
    const badge = $("p-state");
    badge.textContent = o.state;
    badge.dataset.variant = table.querySelector(`tbody .pd-badge`) ? variant[o.state] : "neutral";
    const who = $("p-by");
    const face = document.createElement("span");
    face.className = "pd-avatar";
    face.dataset.size = "sm";
    face.dataset.tone = String(([...o.by].reduce((n, c) => n + c.codePointAt(0), 0) % 4) + 1);
    face.setAttribute("aria-hidden", "true");
    const letters = document.createElement("span");
    letters.className = "pd-avatar-letters";
    letters.textContent = o.by
      .split(" ")
      .map((w) => w[0])
      .join("");
    face.append(letters);
    who.replaceChildren(face, o.by);
    const list = $("p-list").querySelector(".pd-file-item-name");
    list.textContent = `${o.id}-packing-list.pdf`;
    const time = (id, words) => {
      const at = $(id).querySelector(".pd-timeline-time");
      if (at) at.textContent = words;
    };
    const tone = (id, value) =>
      value ? $(id).setAttribute("data-tone", value) : $(id).removeAttribute("data-tone");
    time("w-confirmed", `${o.day}, 09:20`);
    tone("w-confirmed", "success");
    tone("w-packed", o.state === "New" ? "" : "success");
    tone("w-road", o.state === "Late" ? "destructive" : "");
    $("w-road").querySelector(".pd-timeline-title").textContent =
      o.state === "Late" ? "Truck has not left" : "On the road";
    tone("w-signed", o.state === "Delivered" ? "success" : "");
    $("order-delete").querySelector(".pd-dialog-title").textContent = `Delete ${o.id}?`;
  }
  const variant = {
    New: "neutral",
    Late: "destructive",
    Packing: "warning",
    "On the road": "info",
    Delivered: "success",
  };

  search.addEventListener("input", filter);
  $("search-clear").addEventListener("click", () => {
    search.value = "";
    filter();
    search.focus();
  });
  for (const select of [state, by])
    select.addEventListener("change", () => {
      tags();
      filter();
    });
  $("order-tags").addEventListener("pd:remove", (e) => {
    const select = $(e.target.dataset.of);
    select.value = "any";
    filter();
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("#clear-all")) clear();
  });

  table.addEventListener("pd:row", (e) => show(e.detail.value));
  table.addEventListener("pd:change", (e) => {
    const n = e.detail?.chosen?.length ?? 0;
    $("chosen").hidden = !n;
    $("chosen-count").textContent = `${n} chosen`;
  });
  $("book-chosen").addEventListener("click", () => {
    const boxes = all.map((r) => r.querySelector(".pd-checkbox")).filter((c) => c.checked);
    Paradise.toast({ title: `${boxes.length} trucks booked`, variant: "success" });
    for (const c of boxes) c.checked = false;
    for (const r of all) r.removeAttribute("data-selected");
    table.querySelector(".pd-row-all").checked = table.querySelector(".pd-row-all").indeterminate =
      false;
    $("chosen").hidden = true;
  });
  $("order-close").addEventListener("click", () => show(null));
  drawer.addEventListener("close", () => {
    if (!wide.matches && open !== null) show(null);
  });
  const book = $("book");
  const sign = book.querySelector(".or-sign");
  const truck = sign.innerHTML;
  book.addEventListener("click", () => {
    if (book.getAttribute("aria-busy") === "true") return;
    const id = open;
    book.setAttribute("aria-busy", "true");
    sign.innerHTML = '<span class="pd-spinner" role="status" aria-label="Loading"></span>';
    setTimeout(() => {
      book.removeAttribute("aria-busy");
      sign.innerHTML =
        '<span class="pd-icon" data-icon="check" role="img" aria-label="Done"></span>';
      Paradise.toast({
        title: `Truck booked for ${id}`,
        variant: "success",
        action: { label: "Undo", run: () => {} },
      });
      setTimeout(() => (sign.innerHTML = truck), 1600);
    }, 700);
  });
  $("order-delete")
    .querySelector("form")
    .addEventListener("submit", (e) => {
      if (e.submitter?.value !== "ok") return;
      const row = all.find((r) => idOf(r) === open);
      if (!row) return;
      const id = open;
      row.dataset.gone = "";
      show(null);
      filter();
      Paradise.toast({ title: `${id} is deleted`, variant: "info" });
    });

  // The menu of the right mouse button acts on the row it was opened on.
  let under = null;
  table.addEventListener("contextmenu", (e) => {
    under = e.target.closest("tbody tr") ?? under;
  });
  $("ctx-open").addEventListener("click", () => under && show(idOf(under)));
  $("ctx-copy").addEventListener("click", () => {
    if (under) void navigator.clipboard?.writeText(idOf(under));
  });

  wide.addEventListener("change", place);
  // There is room beside the table on a wide screen, so an order is open from the start.
  show(wide.matches ? "SO-1053" : null);
})();
