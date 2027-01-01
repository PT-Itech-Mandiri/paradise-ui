@php
    $week ??= [
        ['day' => 'Mon', 'in' => 42, 'out' => 36],
        ['day' => 'Tue', 'in' => 35, 'out' => 48],
        ['day' => 'Wed', 'in' => 58, 'out' => 44],
        ['day' => 'Thu', 'in' => 47, 'out' => 61],
        ['day' => 'Fri', 'in' => 39, 'out' => 57],
    ];
    $series = ['in' => 'In', 'out' => 'Out'];
@endphp
<div style="display:grid;gap:2rem;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr))">
  <x-pd.chart kind="bar" label="Tons in and out, as bars" :data="$week" x="day" :series="$series" :height="180" />
  <x-pd.chart kind="line" label="Tons in and out, as lines" :data="$week" x="day" :series="$series" :height="180" />
  <x-pd.chart kind="area" label="Tons out" :data="$week" x="day" :series="['out' => ['label' => 'Out', 'color' => 'var(--chart-3)']]" :height="180" legend />
  <x-pd.donut-chart label="What was sold" total-label="tons" :parts="['Pipe' => 548, 'Fittings' => 301, 'Valves' => 171]" />
  <x-pd.rank-bars label="Tons by customer" :top="4" style="grid-column:1/-1" :items="[
      'Acme Refinery' => 312,
      'Contoso Water' => 248,
      'Fabrikam Power' => 190,
      'Litware Chemical' => 121,
      'Proseware Mills' => 64,
      'Tailspin Foods' => 41,
  ]" />
</div>
