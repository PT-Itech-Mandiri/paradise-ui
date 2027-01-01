<?php
$figure = static fn(string $name, string $value) => [
    pd\tag('h3', ['class' => 'pd-bento-label'], $name),
    pd\tag('p', ['class' => 'pd-bento-figure'], $value),
];
?>
<?= pd\bento('The day at a glance', [
    ['id' => 'tons', 'name' => 'Tons sold', 'cols' => 2, 'body' => [$figure('Tons sold', '1,084'), pd\sparkline('Rising since September', [771, 831, 789, 899, 938, 1084])]],
    ['id' => 'open', 'name' => 'Open orders', 'body' => $figure('Open orders', '49')],
    ['id' => 'top', 'name' => 'Top goods', 'rows' => 2, 'body' => [
        pd\tag('h3', ['class' => 'pd-bento-label', 'style' => 'margin-bottom:0.75rem'], 'Top goods'),
        pd\rank_bars('Tons by goods', ['Pipe' => 548, 'Fittings' => 301, 'Valves' => 171, 'Flanges' => 64]),
    ]],
    ['id' => 'rack', 'name' => 'Rack B', 'body' => pd\meter('Rack B', 86, tone: 'warning')],
    ['id' => 'late', 'name' => 'Late trucks', 'body' => $figure('Late trucks', '2')],
    ['id' => 'week', 'name' => 'This week', 'body' => $figure('This week', '18')],
], sortable: true, name: 'tiles') ?>
