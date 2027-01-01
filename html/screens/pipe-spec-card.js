// The pipe card: another size redraws the section and its numbers. The buttons only say what they would do.
(() => {
  const card = document.querySelector(".ps-card");
  const specs = JSON.parse(card.dataset.specs);
  const at = (selector) => card.querySelector(selector);
  let now = "12-s80";

  card.addEventListener("change", (e) => {
    if (e.target.name !== "size") return;
    now = e.target.value;
    const [, nps, schedule, od, wt, stock, room] = specs[now];
    const od1 = od.toFixed(1);
    const wt2 = wt.toFixed(2);
    const kg = 0.0246615 * (od - wt) * wt;
    const inner = Math.max(22, 56 - (wt / od) * 56 * 2.4);
    const tone = stock > 40 ? "success" : "warning";
    at(".ps-drawing").setAttribute(
      "aria-label",
      `Cross section of ${nps} ${schedule} seamless steel pipe, outside diameter ${od} mm, wall thickness ${wt} mm`,
    );
    at(".ps-bore").setAttribute("r", inner.toFixed(2));
    at(".ps-wall").setAttribute("x1", (114 + inner).toFixed(2));
    at(".ps-od").textContent = `OD ${od1}`;
    at(".ps-wt").textContent = `WT ${wt2} mm`;
    at(".ps-title").textContent = `Seamless Line Pipe ${nps} ${schedule}`;
    at(".ps-code").textContent =
      `PIPE SA/A106-B API-5L-B B36.10 SMLS BE 6M ${od1}x${wt2}MM (${nps} ${schedule})`;
    const badge = at(".ps-stock");
    badge.textContent = `${stock} in yard`;
    badge.dataset.variant = tone;
    const facts = card.querySelectorAll("dd");
    [`${od1} mm`, `${wt2} mm`, `${kg.toFixed(2)} kg/m`, `${(kg * 6).toFixed(1)} kg`].forEach(
      (text, i) => (facts[i].textContent = text),
    );
    at(".ps-pieces").textContent = `${stock} / ${room} pcs`;
    const meter = at(".pd-meter");
    const part = Math.round((stock / room) * 10000) / 100;
    meter.style.setProperty("--pd-value", part);
    meter.setAttribute("aria-valuenow", stock);
    meter.setAttribute("aria-valuemax", room);
    meter.dataset.tone = tone;
    at(".pd-meter-value").textContent = `${Math.round(part)}%`;
  });
  at(".ps-add").addEventListener("click", () =>
    Paradise.toast({
      title: `Added ${specs[now][0]} pipe`,
      text: "1 joint (6 m) added to the quotation tray.",
      variant: "success",
    }),
  );
  at(".ps-cert").addEventListener("click", () =>
    Paradise.toast({
      title: "Mill certificate preview",
      text: "EN 10204 3.1 heat lot H-88412 ready.",
      variant: "info",
    }),
  );
})();
