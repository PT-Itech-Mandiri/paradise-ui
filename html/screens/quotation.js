// The quotation: the customer is looked up, the price follows the lines, and the draft is seen, kept or sent.
(() => {
  const $ = (id) => document.getElementById(id);
  const form = $("qt-form");
  const lines = $("qt-lines");
  const goods = JSON.parse(lines.dataset.goods);
  const money = (n) => `$${n.toLocaleString("en")}`;

  // A browser that styles its own list can cut a long name short, with a button of the select's own around it.
  const cuttable = CSS.supports("appearance", "base-select");
  function cut(select) {
    if (!cuttable || select.querySelector("button")) return;
    const button = document.createElement("button");
    button.append(document.createElement("selectedcontent"));
    select.prepend(button);
  }
  lines.querySelectorAll("select").forEach(cut);

  // ---- The customer: looked up with a wait, as a server would
  const field = $("customer");
  const box = field.closest(".pd-combobox");
  const list = box.querySelector("datalist");
  const everyone = [...$("qt-customers").options];
  const help = $("customer-help");
  let looked = false;
  let wait = 0;
  const chosen = () => everyone.find((o) => o.value === field.value);
  function terms() {
    const c = chosen();
    help.textContent = c
      ? `Pays ${c.dataset.pays.toLowerCase().replace(/^(\d)/, "in $1")}`
      : "Its terms come along";
  }
  function empty() {
    if (!field.value && !looked) {
      list.replaceChildren();
      box.dataset.status = "Type a name or a city";
    }
  }
  field.addEventListener("input", (e) => {
    if (e.inputType === "insertReplacementText" || !(e instanceof InputEvent)) return;
    clearTimeout(wait);
    const words = field.value.toLowerCase();
    if (!words.trim()) {
      box.removeAttribute("aria-busy");
      return empty();
    }
    delete box.dataset.status;
    box.setAttribute("aria-busy", "true");
    wait = setTimeout(() => {
      looked = true;
      list.replaceChildren(
        ...everyone
          .filter((o) => `${o.value} ${o.dataset.note}`.toLowerCase().includes(words))
          .map((o) => o.cloneNode()),
      );
      box.removeAttribute("aria-busy");
    }, 450);
  });
  box.addEventListener("pd:change", () => {
    clearTimeout(wait);
    box.removeAttribute("aria-busy");
    empty();
    terms();
  });

  // ---- What the browser says about a mail address
  const mail = $("contact").closest(".pd-field").querySelector(".pd-error");
  mail.dataset.valueMissing = "Who gets the quotation?";
  mail.dataset.typeMismatch = "That is not a mail address";

  // ---- Lines and price
  const rows = () => [...lines.querySelectorAll(".qt-line")];
  const read = (row) => {
    const g = goods[row.querySelector("select").value];
    return { ...g, count: Number(row.querySelector(".pd-number-input").value) || 1 };
  };
  const less = () => Number($("qt-less").value);
  const sum = () => rows().reduce((n, r) => n + read(r).count * read(r).price, 0);
  const total = () => Math.round(sum() * (1 - less() / 100));
  const ship = () => form.querySelector('input[name="ship"]:checked').value;
  function price() {
    const all = rows();
    for (const row of all) {
      const l = read(row);
      row.querySelector(".pd-number-unit").textContent = l.unit;
      row.querySelector(".qt-sum").textContent = money(l.count * l.price);
      const remove = row.querySelector(".qt-remove");
      remove.disabled = all.length === 1;
      remove.setAttribute("aria-label", `Remove ${l.label}`);
      if (remove.dataset.tip) remove.dataset.tip = `Remove ${l.label}`;
    }
    const text = lines.closest(".pd-card").querySelector(".pd-card-text");
    text.textContent = all.length === 1 ? "1 line" : `${all.length} lines`;
    $("qt-goods").textContent = money(sum());
    $("qt-off").textContent = `−${money(sum() - total())}`;
    $("qt-way").textContent = ship() === "ours" ? "Included" : "Not included";
    $("qt-total").textContent = money(total());
  }
  form.addEventListener("input", price);
  form.addEventListener("change", (e) => {
    if (e.target.matches(".pd-number-input") && !e.target.value) e.target.value = 1;
    price();
  });
  let added = 0;
  $("qt-add").addEventListener("click", () => {
    const row = $("qt-line").content.firstElementChild.cloneNode(true);
    added++;
    row.querySelector("select").id = `goods-new-${added}`;
    row.querySelector(".pd-number-input").id = `count-new-${added}`;
    cut(row.querySelector("select"));
    lines.append(row);
    price();
  });
  lines.addEventListener("click", (e) => {
    const b = e.target.closest(".qt-remove");
    if (!b || b.disabled) return;
    b.closest(".qt-line").remove();
    price();
    $("qt-add").focus();
  });

  // ---- The steps: a done one is a button, and stays where it is
  $("qt-steps").addEventListener("pd:change", (e) => e.preventDefault());

  // ---- Letters
  const note = $("qt-note");
  for (const [id, property, value] of [
    ["qt-bold", "fontWeight", "700"],
    ["qt-italic", "fontStyle", "italic"],
  ])
    $(id).addEventListener("click", () => {
      const on = $(id).getAttribute("aria-pressed") !== "true";
      $(id).setAttribute("aria-pressed", String(on));
      note.style[property] = on ? value : "";
    });

  // ---- Files: refused ones are said so, the others are on their way for a moment
  const upload = $("qt-upload");
  const files = $("qt-files");
  const bytes = (n) =>
    n < 1000 ? `${n} B` : n < 1e6 ? `${Math.round(n / 1000)} KB` : `${(n / 1e6).toFixed(1)} MB`;
  const refusal = (file) => {
    const name = file.name.toLowerCase();
    const fits = upload.accept
      .split(",")
      .some((a) =>
        a.startsWith(".") ? name.endsWith(a) : file.type.startsWith(a.replace("*", "")),
      );
    if (!fits) return `Only ${upload.accept}`;
    if (file.size > Number(upload.dataset.maxSize))
      return `Larger than ${bytes(Number(upload.dataset.maxSize))}`;
    return "";
  };
  const kinds = [
    [/\.pdf$/i, "pdf", "file-type-pdf"],
    [/\.(xlsx?|csv)$/i, "sheet", "file-spreadsheet"],
    [/\.(png|jpe?g|webp|gif|svg)$/i, "image", "photo"],
  ];
  function add(file) {
    const line = $("qt-file-line").content.firstElementChild.cloneNode(true);
    const [, kind, icon] = kinds.find(([test]) => test.test(file.name)) ?? [null, "", "file"];
    if (kind) line.dataset.kind = kind;
    else delete line.dataset.kind;
    line.querySelector(".pd-icon").dataset.icon = icon;
    line.querySelector(".pd-file-item-name").textContent = file.name;
    const x = line.querySelector("[data-pd-dismiss]");
    x.setAttribute("aria-label", `Remove ${file.name}`);
    if (x.dataset.tip) x.dataset.tip = `Remove ${file.name}`;
    const under = line.querySelector(".pd-file-item-under");
    const bar = line.querySelector(".pd-file-bar");
    bar.setAttribute("aria-label", `Uploading ${file.name}`);
    let done = 0;
    const say = () => {
      under.textContent = done < 100 ? `${done}% of ${bytes(file.size)}` : bytes(file.size);
      bar.setAttribute("aria-valuenow", done);
      bar.style.setProperty("--pd-value", done);
    };
    say();
    files.append(line);
    const timer = setInterval(() => {
      done += 20;
      say();
      if (done < 100) return;
      clearInterval(timer);
      bar.remove();
    }, 200);
  }
  upload.addEventListener("change", () => {
    let told = false;
    for (const file of upload.files) {
      const why = refusal(file);
      if (!why) add(file);
      else if (!told) {
        told = true;
        Paradise.toast({ title: `${file.name} was not added`, text: why, variant: "error" });
      }
    }
    // The list holds them now: the field asks again.
    upload.value = "";
    upload.setCustomValidity("");
    const title = upload.closest(".pd-file").querySelector(".pd-file-title");
    title.textContent = title.dataset.was ?? title.textContent;
  });

  // ---- Preview, keep, send
  const name = () => field.value || "the customer";
  function summary() {
    const entry = (term, value) => {
      const div = document.createElement("div");
      div.append(
        Object.assign(document.createElement("dt"), { textContent: term }),
        Object.assign(document.createElement("dd"), { textContent: value }),
      );
      return div;
    };
    const papers = [...form.elements["papers[]"].selectedOptions].map((o) => o.value);
    $("qt-summary").replaceChildren(
      ...rows().map((r) => entry(`${read(r).count} ${read(r).unit}`, read(r).label)),
      entry("Papers", papers.join(", ") || "None"),
      entry("Total", money(total())),
    );
    $("qt-preview").querySelector(".pd-dialog-text").textContent = `As ${name()} gets it.`;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest('[commandfor="qt-preview"][command="show-modal"]')) summary();
  });
  $("qt-keep").addEventListener("click", () =>
    Paradise.toast({ title: "The draft is kept", variant: "success" }),
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    Paradise.close("qt-preview");
    $("qt-sent").querySelector(".pd-empty-text").textContent =
      `You hear from us when ${name()} opens it.`;
    Paradise.open("qt-sent");
  });
})();
