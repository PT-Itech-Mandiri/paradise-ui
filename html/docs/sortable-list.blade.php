@php($steps = ['cut' => ['Cut the pipe', 'Saw'], 'bevel' => ['Bevel both ends', 'Lathe'], 'weld' => ['Weld the flanges', 'Weld'], 'test' => ['Pressure test', 'Test'], 'paint' => ['Paint and mark', 'Paint'], 'pack' => ['Pack on a pallet', 'Yard']])
<div style="max-width: 28rem">
  <x-pd.sortable-list label="Steps of the job" name="steps">
    @foreach ($steps as $id => [$step, $who])
      <x-pd.sortable-list.item :$id :label="$step">
        <span style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem"><span>{{ $step }}</span><x-pd.badge>{{ $who }}</x-pd.badge></span>
      </x-pd.sortable-list.item>
    @endforeach
  </x-pd.sortable-list>
</div>
