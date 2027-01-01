<?php
// Dashboard: the numbers of the month, what is due, and the work of the week, with tiles, counts and cards to move.
declare(strict_types=1);
require __DIR__ . '/_app.php';
require_once __DIR__ . '/../paradise-play.php';

const MONTHS = [
    ['month' => 'Jul', 'pipe' => 412, 'fittings' => 238, 'valves' => 121],
    ['month' => 'Aug', 'pipe' => 446, 'fittings' => 251, 'valves' => 134],
    ['month' => 'Sep', 'pipe' => 398, 'fittings' => 262, 'valves' => 129],
    ['month' => 'Oct', 'pipe' => 473, 'fittings' => 274, 'valves' => 152],
    ['month' => 'Nov', 'pipe' => 521, 'fittings' => 268, 'valves' => 149],
    ['month' => 'Dec', 'pipe' => 548, 'fittings' => 301, 'valves' => 171],
];
const WEEKS = [
    ['week' => 'W45', 'asked' => 34, 'won' => 12],
    ['week' => 'W46', 'asked' => 41, 'won' => 15],
    ['week' => 'W47', 'asked' => 38, 'won' => 17],
    ['week' => 'W48', 'asked' => 47, 'won' => 16],
    ['week' => 'W49', 'asked' => 44, 'won' => 21],
    ['week' => 'W50', 'asked' => 52, 'won' => 23],
    ['week' => 'W51', 'asked' => 49, 'won' => 26],
];
const TONS = [
    ['day' => 'Mon', 'in' => 42, 'out' => 36],
    ['day' => 'Tue', 'in' => 35, 'out' => 48],
    ['day' => 'Wed', 'in' => 58, 'out' => 44],
    ['day' => 'Thu', 'in' => 47, 'out' => 61],
    ['day' => 'Fri', 'in' => 39, 'out' => 57],
    ['day' => 'Sat', 'in' => 18, 'out' => 22],
];
const GROUPS = ['Pipe' => 548, 'Fittings' => 301, 'Valves' => 171, 'Gaskets and bolts' => 64];
const STATES = ['Late' => 'destructive', 'Packing' => 'warning', 'On the road' => 'info', 'Delivered' => 'success'];
const DUE = [
    ['id' => 'SO-1042', 'customer' => 'Acme Refinery', 'goods' => 'Seamless pipe 6 in, SCH 40', 'due' => '28 Dec', 'tons' => 12.4, 'state' => 'Late'],
    ['id' => 'SO-1047', 'customer' => 'Northwind Shipyard', 'goods' => 'Weld neck flange, 150#', 'due' => '30 Dec', 'tons' => 3.1, 'state' => 'Packing'],
    ['id' => 'SO-1051', 'customer' => 'Contoso Water', 'goods' => 'Butterfly valve 8 in', 'due' => '30 Dec', 'tons' => 1.8, 'state' => 'On the road'],
    ['id' => 'SO-1053', 'customer' => 'Fabrikam Power', 'goods' => 'Elbow 90, long radius', 'due' => '2 Jan', 'tons' => 4.6, 'state' => 'Packing'],
    ['id' => 'SO-1038', 'customer' => 'Tailspin Foods', 'goods' => 'Stainless pipe 2 in, 304L', 'due' => '27 Dec', 'tons' => 0.9, 'state' => 'Delivered'],
];
const RACKS = [
    ['Rack A, pipe to 4 in', 64, 'success'],
    ['Rack B, pipe over 4 in', 91, 'destructive'],
    ['Rack C, fittings', 78, 'warning'],
    ['Yard, plate and beam', 43, 'success'],
];
const STATS = [
    ['Sold in December', '1,084', 't', 8, true, 'on November', 'Rising since September', [771, 831, 789, 899, 938, 1084], null],
    ['Open quotations', '49', null, -6, false, 'on last week', '52, now 49', [34, 41, 38, 47, 44, 52, 49], 'var(--chart-2)'],
    ['Delivered on time', '94', '%', 3, true, 'on November', 'Rising to 94 percent', [88, 90, 87, 91, 91, 94], 'var(--chart-3)'],
    ['Days to pay', '37', null, -4, true, 'on November', 'Falling to 37 days', [44, 43, 45, 41, 41, 37], 'var(--chart-4)'],
];
const BOARD = [
    ['pick', 'To pick', null, [['SO-1053', 'Acme Refinery'], ['SO-1054', 'Contoso Water']]],
    ['pack', 'Packing', 3, [['SO-1048', 'Fabrikam Power']]],
    ['road', 'On the road', null, [['SO-1051', 'Tailspin Foods']]],
];
const COUNTS = [['id' => 'p6', 'item' => 'Pipe 6 in', 'count' => 42], ['id' => 'f4', 'item' => 'Flange 4 in', 'count' => 260], ['id' => 'v8', 'item' => 'Valve 8 in', 'count' => 14]];

$tons = static fn(int|float $n) => pd\amount($n) . ' t';
$title = static fn(string $text) => pd\tag('h2', ['class' => 'db-tile-title'], $text);

$head = screen\heading('Good morning, Mira', [
    pd\date_range_picker('range', value: ['from' => '2026-07-01', 'to' => '2026-12-31'], class: 'db-dates'),
    pd\button('Report', 'outline', icon: 'download', id: 'db-report'),
    pd\button('New quotation', icon: 'plus', href: screen\to('quotation')),
], 'Five orders are due before the holidays.');

$alert = pd\alert('Rack B is nearly full', ['41 tons of 6 inch pipe arrive on Friday. ', pd\link('Find room for them', screen\to('product'))], 'warning', dismiss: true);

$stats = pd\tag('div', ['class' => 'db-stats'], array_map(static fn(array $s) => pd\stat(
    $s[0],
    $s[1],
    $s[2],
    $s[3],
    $s[4],
    $s[5],
    body: pd\sparkline($s[6], $s[7], $s[8], class: 'db-spark'),
), STATS));

$sold = pd\card(
    'Tons sold',
    [
        pd\tag('div', ['id' => 'db-months'], pd\chart('bar', 'Tons sold in each month by group', MONTHS, 'month', ['pipe' => 'Pipe', 'fittings' => 'Fittings', 'valves' => 'Valves'], $tons, stacked: true, suffix: ' t')),
        pd\tag('div', ['id' => 'db-groups', 'class' => 'db-donut', 'hidden' => true], pd\donut_chart('Tons sold in December by group', GROUPS, totalLabel: 'in December', format: $tons)),
    ],
    actions: pd\segmented_control('view', 'Show tons sold by', ['months' => 'Months', 'groups' => 'Groups'], 'months', 'sm', id: 'db-view'),
    class: 'db-sold',
);

$room = pd\card(
    'Room in the warehouse',
    [
        array_map(static fn(array $r) => pd\tag('div', ['class' => 'db-rack'], [
            pd\meter($r[0], $r[1], tone: $r[2]),
            pd\skeleton(null, '2.25rem', hidden: true),
        ]), RACKS),
        pd\progress('Year count, 312 of 480 shelves', 65, class: 'db-year'),
    ],
    actions: pd\button('Count again', 'ghost', 'sm', id: 'db-count'),
    class: 'db-room',
);

$due = pd\card(
    'Due soon',
    pd\table('Orders that are due soon', [
        'id' => ['head' => 'Order', 'cell' => fn($o) => pd\tag('b', [], $o['id'])],
        'customer' => 'Customer',
        'goods' => ['head' => 'Goods', 'cell' => fn($o) => pd\tag('span', ['class' => 'sc-muted'], $o['goods'])],
        'tons' => ['head' => 'Tons', 'align' => 'end', 'cell' => fn($o) => number_format($o['tons'], 1)],
        'due' => 'Due',
        'state' => ['head' => 'State', 'cell' => fn($o) => pd\badge($o['state'], STATES[$o['state']], true)],
    ], DUE, class: 'db-due'),
    actions: pd\link('All orders', screen\to('orders'), class: 'db-all'),
    flush: true,
);

$today = pd\card('Today', pd\timeline([
    pd\timeline_item('SO-1051 left for Contoso Water', '09:40', 'truck', 'success', '2 pallets, truck 7'),
    pd\timeline_item('Quotation QT-338 accepted', '09:12', 'file-invoice', 'primary'),
    pd\timeline_item('8 gaskets missing in SO-1047', '08:55', 'package', 'warning'),
    pd\timeline_item('Tom Valve joined the team', '08:30', 'user-plus'),
]));

$charts = pd\tag('div', ['class' => 'db-two'], [
    pd\card('Quotations asked and won', pd\chart('line', 'Quotations asked and won in each week', WEEKS, 'week', ['asked' => 'Asked', 'won' => 'Won'], height: 200)),
    pd\card('In and out of the yard', pd\chart('area', 'Tons in and out of the yard in each day of this week', TONS, 'day', [
        'in' => ['label' => 'In', 'color' => 'var(--chart-3)'],
        'out' => ['label' => 'Out', 'color' => 'var(--chart-2)'],
    ], $tons, height: 200, suffix: ' t')),
]);

$tiles = pd\bento('Goods and counts', [
    ['id' => 'goods', 'name' => 'Tons by goods', 'cols' => 2, 'body' => [$title('Tons by goods'), pd\rank_bars('Tons by goods in December', GROUPS, format: $tons)]],
    ['id' => 'counts', 'name' => 'Counts to check', 'cols' => 2, 'body' => [$title('Counts to check'), pd\editable_table('Counts to check', [
        'item' => 'Item',
        'count' => ['head' => 'Count', 'edit' => true, 'type' => 'number', 'align' => 'end'],
    ], COUNTS)]],
], sortable: true);

$board = pd\card('Work of this week', pd\kanban('Orders of this week', array_map(static fn(array $c) => [
    'id' => $c[0],
    'title' => $c[1],
    'limit' => $c[2],
    'cards' => array_map(static fn(array $job) => ['id' => $job[0], 'name' => $job[0], 'body' => [
        pd\tag('p', ['class' => 'db-job'], $job[0]),
        pd\tag('p', ['class' => 'db-job-who'], $job[1]),
    ]], $c[3]),
], BOARD)));

$main = [
    $head,
    $alert,
    $stats,
    pd\tag('div', ['class' => 'db-row'], [$sold, $room]),
    pd\tag('div', ['class' => 'db-row'], [$due, $today]),
    $charts,
    $tiles,
    $board,
];

echo screen\page('dashboard', 'Home', screen\frame('dashboard', ['Home' => null], $main), play: true);
