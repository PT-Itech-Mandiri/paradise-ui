<div style="display: grid; gap: 1rem; width: 100%; max-width: 42rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))">
  <?php $ports = ['Bay of Test', 'Lake Sample', 'Mount Demo', 'Port Example', 'Port Placeholder']; ?>
  <?= pd\combobox('port', $ports, 'One', 'Port Example', 'Choose a port') ?>
  <?= pd\combobox('town', [], 'From a server', placeholder: 'Type port', server: true, status: 'Type a name') ?>
  <div style="grid-column: 1 / -1">
    <?= pd\combobox('papers', ['Mill certificate', 'Packing list', 'Inspection report', 'Paint report'], 'Several', ['Mill certificate', 'Packing list'], 'Choose papers', multiple: true) ?>
  </div>
</div>
<script>
  // Stands for your server: new <option> lines in the datalist, and aria-busy while you wait.
  (() => {
    const ports = ["Bay of Test", "Lake Sample", "Mount Demo", "Port Example", "Port Placeholder"];
    let last = 0;
    document.addEventListener("input", (e) => {
      if (e.target.id !== "town" || e.inputType === "insertReplacementText") return;
      const box = e.target.closest(".pd-combobox");
      const text = e.target.value.toLowerCase();
      const mine = ++last;
      box.setAttribute("aria-busy", "true");
      setTimeout(() => {
        if (mine !== last) return;
        const found = ports.filter((p) => p.toLowerCase().includes(text));
        box.querySelector("datalist").replaceChildren(...found.map((p) => new Option(p, p)));
        box.removeAttribute("aria-busy");
        if (found.length) delete box.dataset.status;
        else box.dataset.status = "Type a name";
      }, 500);
    });
  })();
</script>
