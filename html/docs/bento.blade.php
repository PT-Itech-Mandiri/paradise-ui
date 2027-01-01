<x-pd.bento label="The day at a glance" name="tiles" sortable>
  <x-pd.bento.tile id="tons" label="Tons sold" :cols="2">
    <h3 class="pd-bento-label">Tons sold</h3>
    <p class="pd-bento-figure">1,084</p>
    <x-pd.sparkline label="Rising since September" :values="[771, 831, 789, 899, 938, 1084]" />
  </x-pd.bento.tile>
  <x-pd.bento.tile id="open" label="Open orders">
    <h3 class="pd-bento-label">Open orders</h3>
    <p class="pd-bento-figure">49</p>
  </x-pd.bento.tile>
  <x-pd.bento.tile id="top" label="Top goods" :rows="2">
    <h3 class="pd-bento-label" style="margin-bottom:0.75rem">Top goods</h3>
    <x-pd.rank-bars label="Tons by goods" :items="['Pipe' => 548, 'Fittings' => 301, 'Valves' => 171, 'Flanges' => 64]" />
  </x-pd.bento.tile>
  <x-pd.bento.tile id="rack" label="Rack B">
    <x-pd.meter label="Rack B" :value="86" tone="warning" />
  </x-pd.bento.tile>
  <x-pd.bento.tile id="late" label="Late trucks">
    <h3 class="pd-bento-label">Late trucks</h3>
    <p class="pd-bento-figure">2</p>
  </x-pd.bento.tile>
  <x-pd.bento.tile id="week" label="This week">
    <h3 class="pd-bento-label">This week</h3>
    <p class="pd-bento-figure">18</p>
  </x-pd.bento.tile>
</x-pd.bento>
