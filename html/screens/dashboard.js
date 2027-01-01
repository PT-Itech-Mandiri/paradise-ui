// The dashboard: the report, which chart is shown, and the racks that are counted again.
(() => {
  const $ = (id) => document.getElementById(id);

  $("db-report").addEventListener("click", () =>
    Paradise.toast({
      title: "The report is ready",
      text: "December, 4 pages",
      variant: "success",
    }),
  );

  $("db-view").addEventListener("change", (e) => {
    $("db-months").hidden = e.target.value !== "months";
    $("db-groups").hidden = e.target.value !== "groups";
  });

  const count = $("db-count");
  const racks = (counting) => {
    for (const rack of document.querySelectorAll(".db-rack")) {
      rack.querySelector(".pd-meter").hidden = counting;
      rack.querySelector(".pd-skeleton").hidden = !counting;
    }
  };
  count.addEventListener("click", () => {
    if (count.getAttribute("aria-busy") === "true") return;
    count.setAttribute("aria-busy", "true");
    racks(true);
    setTimeout(() => {
      count.removeAttribute("aria-busy");
      racks(false);
    }, 1200);
  });
})();
