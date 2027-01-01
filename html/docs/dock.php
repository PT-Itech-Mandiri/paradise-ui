<div style="display: flex; flex-direction: column; align-items: center; gap: 2rem; padding-top: 5rem">
  <?= pd\dock('Places', [
      ['id' => 'Home', 'label' => 'Home', 'icon' => 'home'],
      ['id' => 'Notes', 'label' => 'Notes', 'icon' => 'notes'],
      ['id' => 'Plans', 'label' => 'Plans', 'icon' => 'calendar'],
      ['id' => 'Books', 'label' => 'Books', 'icon' => 'books'],
      ['id' => 'Map', 'label' => 'Map', 'icon' => 'map-2'],
      ['id' => 'Music', 'label' => 'Music', 'icon' => 'music'],
      ['id' => 'Camera', 'label' => 'Camera', 'icon' => 'camera'],
  ], 'Home', id: 'places') ?>
</div>
<p style="text-align: center">You are at <span id="at">Home</span></p>
<script>
  document.getElementById("places").addEventListener("pd:change", (e) => {
    document.getElementById("at").textContent = e.detail.id;
  });
</script>
