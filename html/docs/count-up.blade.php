<div class="pd-actions" id="walk" style="align-items: flex-end; gap: 3rem; margin-bottom: 1.75rem">
  <div><x-pd.count-up :value="12480" style="font-size: 3.75rem; font-weight: 800" /><br>steps</div>
  <div><x-pd.count-up :value="9.6" :format="['style' => 'unit', 'unit' => 'kilometer', 'minimumFractionDigits' => 1]" text="9.6 km" style="font-size: 1.875rem; font-weight: 700" /><br>walked</div>
  <div><x-pd.count-up :value="0.83" :format="['style' => 'percent']" style="font-size: 1.875rem; font-weight: 700" /><br>of the goal</div>
</div>
<x-pd.button variant="outline" id="another-day">Another day</x-pd.button>
<script>
  {
    const days = [
      [12480, 9.6, 0.83],
      [8215, 6.1, 0.54],
      [15902, 12.3, 1],
    ];
    let day = 0;
    document.getElementById("another-day").addEventListener("click", () => {
      const values = days[++day % days.length];
      document.querySelectorAll("#walk .pd-count").forEach((n, i) => (n.dataset.value = values[i]));
    });
  }
</script>
