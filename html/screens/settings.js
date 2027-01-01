// The settings: saving says so, and the card of a place follows the tree. Nothing is sent anywhere.
(() => {
  const saved = () => Paradise.toast({ title: "Saved", variant: "success" });
  document.getElementById("st-profile").addEventListener("submit", (e) => {
    e.preventDefault();
    saved();
  });
  document.getElementById("st-save-place").addEventListener("click", saved);

  const card = document.querySelector(".st-place");
  document.getElementById("st-tree").addEventListener("pd:change", (e) => {
    const row = e.target.querySelector(":scope > .pd-tree-row");
    const name = row.querySelector(".pd-tree-name").textContent;
    card.querySelector(".pd-card-title").textContent = name;
    card.querySelector(".pd-card-text").textContent =
      row.querySelector(".pd-tree-note")?.textContent ?? "";
    document.getElementById("st-place-name").value = name;
    card.querySelector(".pd-checkbox").checked = true;
  });
})();
