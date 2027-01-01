<?php
$week = [
    ['day' => 'Mon', 'in' => 42, 'out' => 36],
    ['day' => 'Tue', 'in' => 35, 'out' => 48],
    ['day' => 'Wed', 'in' => 58, 'out' => 44],
    ['day' => 'Thu', 'in' => 47, 'out' => 61],
    ['day' => 'Fri', 'in' => 39, 'out' => 57],
];
$series = ['in' => 'In', 'out' => 'Out'];
?>
<div style="display:grid;gap:2rem;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr))">
    <?= pd\chart('bar', 'Tons in and out, as bars', $week, 'day', $series, height: 180) ?>
    <?= pd\chart('line', 'Tons in and out, as lines', $week, 'day', $series, height: 180) ?>
    <?= pd\chart('area', 'Tons out', $week, 'day', ['out' => ['label' => 'Out', 'color' => 'var(--chart-3)']], height: 180, legend: true) ?>
    <?= pd\donut_chart('What was sold', ['Pipe' => 548, 'Fittings' => 301, 'Valves' => 171], totalLabel: 'tons') ?>
    <?= pd\rank_bars('Tons by customer', [
        'Acme Refinery' => 312,
        'Contoso Water' => 248,
        'Fabrikam Power' => 190,
        'Litware Chemical' => 121,
        'Proseware Mills' => 64,
        'Tailspin Foods' => 41,
    ], top: 4, style: 'grid-column:1/-1') ?>
</div>
