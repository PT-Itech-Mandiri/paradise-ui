// The library: pictures that open, files that are filtered, uploads that run on and the colour that is copied.
(() => {
  const $ = (id) => document.getElementById(id);

  // The pictures of the week open large.
  document.querySelectorAll(".lib-week .pd-carousel-slide img").forEach((img, i) => {
    const open = document.createElement("a");
    open.className = "lib-open";
    open.href = img.getAttribute("src");
    open.setAttribute("role", "button");
    open.setAttribute("aria-label", `Open ${img.alt}`);
    Object.assign(open.dataset, { pdLightbox: "week", index: i, alt: img.alt, caption: img.alt });
    img.before(open);
    open.append(img);
  });

  const bar = document.querySelector(".lib-files .pd-filter-bar");
  const frame = $("lib-table");
  const rows = [...frame.querySelectorAll("tbody tr")];
  const body = frame.querySelector("tbody");
  const empty = document.querySelector(".lib-empty");
  function filter() {
    const on = [...bar.querySelectorAll(".pd-filter-chip:not([data-leaving])")];
    const show = rows.filter((row) => {
      const at = row.querySelector("[data-kind]").dataset;
      return on.every(
        (c) => (c.dataset.filterName === "Kind" ? at.kind : at.by) === c.dataset.filterValue,
      );
    });
    body.replaceChildren(...show);
    frame.hidden = !show.length;
    empty.hidden = show.length > 0;
  }
  // One filter for each name: a new one takes the place of the old.
  bar.addEventListener("pd:add", (e) => {
    for (const chip of bar.querySelectorAll(".pd-filter-chip"))
      if (chip.dataset.filterName === e.detail.filterName) chip.remove();
  });
  bar.addEventListener("pd:change", filter);
  filter();

  const dock = $("lib-uploads");
  const jobs = () => [...dock.querySelectorAll(".pd-upload-job:not([data-leaving])")];
  const status = (s) => jobs().find((j) => j.dataset.status === s);
  let timer = 0;
  function tick() {
    for (const job of jobs().filter((j) => j.dataset.status === "running")) {
      const progress = Number(job.dataset.progress ?? 0) + 5;
      Paradise.upload(dock, {
        id: job.dataset.id,
        progress: Math.min(100, progress),
        status: progress >= 100 ? "done" : "running",
      });
    }
    const next = !status("running") && status("queued");
    if (next) Paradise.upload(dock, { id: next.dataset.id, status: "running", progress: 0 });
    if (!status("running") && !status("queued")) {
      clearInterval(timer);
      timer = 0;
    }
  }
  const run = () => (timer ||= setInterval(tick, 900));
  run();
  dock.addEventListener("pd:cancel", (e) => Paradise.removeUpload(dock, e.detail.id));
  dock.addEventListener("pd:retry", (e) => {
    Paradise.upload(dock, { id: e.detail.id, status: "queued", error: null });
    run();
  });
  let added = 0;
  $("lib-upload").addEventListener("click", () => {
    const name = `photo-${jobs().length + 1}.jpg`;
    Paradise.upload(dock, { id: `n${++added}`, name, status: "queued" });
    run();
  });

  const copy = $("lib-copy");
  const colour = $("lib-colour").querySelector('input[type="color"]');
  const chosen = () => (copy.dataset.copy = colour.value);
  $("lib-colour").addEventListener("input", chosen);
  $("lib-colour").addEventListener("change", chosen);
  copy.addEventListener("pd:copy", () =>
    Paradise.toast({ title: `Copied ${copy.dataset.copy}`, variant: "success" }),
  );
})();
