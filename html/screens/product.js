// The flange: the size and the view pick the drawing; the size also says what is in stock.
(() => {
  const $ = (id) => document.getElementById(id);
  const size = $("pr-nps");
  const count = $("pr-count");
  const add = $("pr-add");
  const view = $("pr-view");
  const rows = [...document.querySelectorAll("tbody tr[data-nps]")];
  const drawings = [...document.querySelectorAll(".pr-flange")];
  let side = "front";

  const row = () => rows.find((r) => r.dataset.nps === size.value);
  function draw() {
    for (const d of drawings)
      d.toggleAttribute("hidden", d.dataset.nps !== size.value || d.dataset.view !== side);
  }
  function show() {
    const s = row().dataset;
    draw();
    for (const r of rows) r.toggleAttribute("data-selected", r.dataset.nps === size.value);
    for (const at of document.querySelectorAll(".pr-nps")) at.textContent = size.value;
    $("pr-bolts").textContent =
      `${s.holes} stud bolts ${s.bolt} with two nuts each, for this size.`;
    const stock = Number(s.stock);
    const meter = $("pr-stock");
    meter.dataset.tone = stock > 100 ? "success" : stock ? "warning" : "destructive";
    meter.style.setProperty("--pd-value", Math.min(100, (stock / 320) * 100));
    meter.setAttribute("aria-valuenow", stock);
    meter.setAttribute("aria-valuetext", `${stock} pieces`);
    meter.querySelector(".pd-meter-value").textContent = `${stock} pieces`;
  }
  size.addEventListener("change", show);
  view.addEventListener("pd:change", (e) => {
    // One side is always shown: a second press on it takes nothing away.
    if (e.detail.value.length) side = e.detail.value[0];
    else view.querySelector(`[value="${side}"]`).setAttribute("aria-pressed", "true");
    draw();
  });
  const able = () => (add.disabled = count.value === "");
  count.addEventListener("input", able);
  count.addEventListener("change", able);
  add.addEventListener("click", () => {
    const n = Number(count.value);
    Paradise.toast({
      title: `${n} flanges in the quotation`,
      text: `${size.value}, ${(n * Number(row().dataset.kg)).toFixed(0)} kg`,
      variant: "success",
    });
  });
})();
