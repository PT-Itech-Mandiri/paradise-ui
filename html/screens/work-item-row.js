// The work items: which are shown, which are chosen, and the state each is in.
(() => {
  const states = {
    backlog: ["Backlog", "circle-dashed", "progress"],
    progress: ["In progress", "circle-dot", "review"],
    review: ["In review", "clock", "done"],
    done: ["Done", "circle-check-filled", "backlog"],
  };
  const card = document.querySelector(".wi-card");
  const rows = [...card.querySelectorAll(".wi-row")];

  function draw() {
    const filter = card.querySelector('input[name="filter"]:checked').value;
    for (const row of rows) {
      const done = row.dataset.state === "done";
      row.hidden = !(filter === "all" || (filter === "open" ? !done : done));
    }
    const shown = rows.filter((r) => !r.hidden).length;
    const chosen = rows.filter((r) => r.querySelector(".wi-pick").checked).length;
    card.querySelector("#wi-count").textContent = `${shown} items shown, ${chosen} selected`;
  }
  card.addEventListener("change", (e) => {
    if (e.target.matches(".wi-pick"))
      e.target.closest(".wi-row").toggleAttribute("data-selected", e.target.checked);
    draw();
  });
  card.addEventListener("click", (e) => {
    const button = e.target.closest(".wi-state");
    if (!button) return;
    const row = button.closest(".wi-row");
    const next = states[row.dataset.state][2];
    const [name, icon] = states[next];
    row.dataset.state = next;
    button.querySelector(".pd-icon").dataset.icon = icon;
    button.setAttribute("aria-label", `${row.dataset.id} status: ${name}. Activate to advance`);
    draw();
  });
  card.querySelector("#wi-new").addEventListener("click", () =>
    Paradise.toast({
      title: "New work item ready",
      text: "Draft SP-420 opened in Yard operations.",
      variant: "info",
    }),
  );
  // A browser may keep the ticks over a reload.
  for (const row of rows)
    row.toggleAttribute("data-selected", row.querySelector(".wi-pick").checked);
  draw();
})();
