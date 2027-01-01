<?php
// Orders: a table that is filtered, sorted and chosen in, with one order beside it, or in a drawer on a phone.
declare(strict_types=1);
require __DIR__ . '/_app.php';

const STATES = ['New' => 'neutral', 'Packing' => 'warning', 'On the road' => 'info', 'Delivered' => 'success', 'Late' => 'destructive'];
const PEOPLE = ['Mira Gasket', 'Rudi Elbow', 'Tom Valve', 'Ada Flange'];

/** Invented orders of invented customers. The same number always gives the same order. */
function orders(): array
{
    $customers = ['Acme Refinery', 'Northwind Shipyard', 'Contoso Water', 'Fabrikam Power', 'Tailspin Foods', 'Litware Chemical', 'Proseware Mills'];
    $goods = ['Seamless pipe 6 in, SCH 40', 'Weld neck flange 4 in, 150#', 'Butterfly valve 8 in', 'Elbow 90, long radius', 'Stainless pipe 2 in, 304L', 'Spiral gasket 6 in', 'Stud bolt M20', 'Equal tee 3 in'];
    $all = [];
    for ($i = 0; $i < 87; $i++) {
        $n = ($i * 7919 + 104729) % 9973;
        $all[] = [
            'id' => 'SO-' . (1060 - $i),
            'customer' => $customers[$n % 7],
            'goods' => $goods[intdiv($n, 7) % 8],
            'day' => gmmktime(0, 0, 0, 12, 30, 2026) - (int) floor($i * 0.9) * 86400,
            'tons' => (($n % 190) + 4) / 10,
            'value' => ($n % 870) * 100 + 4200,
            'state' => $i < 4 ? 'New' : ($i < 14 ? ['Packing', 'On the road', 'Late', 'New', 'Packing'][$n % 5] : ['Delivered', 'Delivered', 'On the road', 'Delivered', 'Late'][$n % 5]),
            'by' => PEOPLE[($n + $i) % 4],
        ];
    }
    return $all;
}

$table = pd\data_table('Orders', [
    'id' => ['head' => 'Order', 'sort' => true, 'cell' => fn($o) => pd\tag('b', ['data-by' => $o['by']], $o['id'])],
    'customer' => ['head' => 'Customer', 'sort' => true],
    'goods' => ['head' => 'Goods', 'sort' => true, 'cell' => fn($o) => pd\tag('span', ['class' => 'sc-muted'], $o['goods'])],
    'day' => ['head' => 'Ordered', 'sort' => fn($o) => $o['day'], 'cell' => fn($o) => gmdate('j M', $o['day'])],
    'tons' => ['head' => 'Tons', 'sort' => true, 'align' => 'end', 'cell' => fn($o) => number_format($o['tons'], 1)],
    'value' => ['head' => 'Value', 'sort' => fn($o) => $o['value'], 'align' => 'end', 'cell' => fn($o) => '$' . number_format($o['value'])],
    'state' => ['head' => 'State', 'sort' => fn($o) => array_search($o['state'], array_keys(STATES), true), 'cell' => fn($o) => pd\badge($o['state'], STATES[$o['state']], true)],
], orders(),
    ...[
        'name' => 'orders',
        'size' => 25,
        'noun' => 'orders',
        'empty' => pd\empty_state('No order fits', 'Try another word, or fewer filters.', pd\button('Clear the filters', 'outline', id: 'clear-all'), 'rack'),
        'class' => 'or-table',
        'data-rows' => true,
    ],
);

$options = fn(string $any, array $of) => ['any' => $any] + array_combine($of, $of);

$head = pd\tag('div', ['class' => 'or-head'], [
    screen\heading('Orders', [
        pd\button('Export', 'outline', icon: 'download', class: 'or-export'),
        pd\button('New order', icon: 'plus'),
    ]),
    pd\tag('div', ['class' => 'sc-row'], [
        pd\input_group('q', ...['before' => pd\icon('search'), 'type' => 'search', 'id' => 'order-search', 'button' => pd\icon_button('Clear the search', 'x', 'ghost', 'icon-sm', id: 'search-clear', hidden: true), 'placeholder' => 'Number, customer or goods', 'aria-label' => 'Search orders']),
        pd\tag('span', ['class' => 'or-state'], [
            pd\icon('filter'),
            pd\select('state', $options('Any state', array_keys(STATES)), ...['value' => 'any', 'id' => 'order-state', 'aria-label' => 'State']),
        ]),
        pd\select('by', $options('Anyone', PEOPLE), ...['value' => 'any', 'id' => 'order-by', 'aria-label' => 'Handled by']),
        pd\tag_list([], id: 'order-tags'),
        pd\tag('div', ['class' => 'or-chosen', 'id' => 'chosen', 'hidden' => true], [
            pd\tag('span', ['class' => 'sc-num', 'id' => 'chosen-count'], ''),
            pd\button('Book trucks', 'secondary', 'sm', 'truck', id: 'book-chosen'),
        ]),
    ]),
]);

$way = fn(string $title, string $id) => pd\timeline_item($title, ' ', id: $id);
$panel = pd\tag('div', ['class' => 'or-panel', 'id' => 'order-panel', 'data-open' => false], [
    pd\tag('div', ['class' => 'or-panel-head'], [
        pd\tag('div', ['class' => 'or-panel-name'], [
            pd\tag('h2', ['class' => 'or-panel-title', 'id' => 'p-id'], 'Order'),
            pd\tag('p', ['class' => 'sc-muted sc-small', 'id' => 'p-customer'], ''),
        ]),
        pd\tag('span', ['class' => 'pd-badge', 'id' => 'p-state', 'data-dot' => true], ''),
        pd\icon_button('Close the order', 'x', 'ghost', 'icon-sm', id: 'order-close'),
    ]),
    pd\tag('div', ['class' => 'or-panel-actions'], [
        pd\button([pd\html('<span class="or-sign"><span class="pd-icon" data-icon="truck" aria-hidden="true"></span></span>'), 'Book a truck'], id: 'book', class: 'or-book'),
        pd\button_group('Order', [
            pd\icon_button('Print the delivery note', 'printer', 'outline'),
            pd\menu('order-more', pd\icon('dots'), [
                pd\menu_item('Order the same again', 'copy'),
                pd\menu_line(),
                pd\menu_item('Delete order', 'trash', danger: true, commandfor: 'order-delete', command: 'show-modal'),
            ], 'end', 'outline', ...['data-size' => 'icon', 'aria-label' => 'More actions']),
        ]),
    ]),
    pd\tabs('order', 'Parts of the order', [
        'facts' => ['Facts', [
            pd\description_list([
                'Goods' => pd\tag('span', ['id' => 'p-goods'], ''),
                'Ordered' => pd\tag('span', ['id' => 'p-day'], ''),
                'Weight' => pd\tag('span', ['id' => 'p-tons'], ''),
                'Value' => pd\tag('span', ['id' => 'p-value'], ''),
                'Handled by' => pd\tag('span', ['class' => 'or-by', 'id' => 'p-by'], ''),
            ]),
            pd\separator('Papers'),
            pd\tag('div', ['class' => 'sc-col or-papers'], [
                pd\file_item('SO-0000-packing-list.pdf', 184000, href: screen\to('orders'), id: 'p-list'),
                pd\file_item('mill-certificate.pdf', 2410000, 'Heat 77A120', href: screen\to('orders')),
            ]),
        ]],
        'way' => ['On its way', pd\timeline([
            $way('Order confirmed', 'w-confirmed'),
            pd\timeline_item('Packed', 'Warehouse 2', id: 'w-packed'),
            pd\timeline_item('On the road', id: 'w-road'),
            pd\timeline_item('Signed for', id: 'w-signed'),
        ])],
        'talk' => ['Remarks', pd\comment('Rudi Elbow', '2 hours ago', 'The end caps are on. Two pipes have a scratch, photos are with the papers.', 'Warehouse')],
    ]),
]);

$context = [
    pd\menu_item('Open', 'eye', id: 'ctx-open'),
    pd\menu_item('Copy the number', 'copy', 'Ctrl C', id: 'ctx-copy'),
    pd\menu_line(),
    pd\menu_item('Export this list', 'download'),
];

$main = [
    $head,
    pd\tag('div', ['class' => 'pd-resizable or-split', 'data-orientation' => 'horizontal'], [
        pd\tag('div', ['class' => 'pd-resizable-panel or-list', 'style' => '--pd-size: 69', 'data-min' => '45'], pd\context_menu('row-menu', $table, $context, 'Order', class: 'or-context')),
        pd\tag('div', ['class' => 'pd-resizable-handle', 'role' => 'separator', 'tabindex' => '0', 'aria-label' => 'Width of the order', 'aria-orientation' => 'vertical'], ''),
        pd\tag('div', ['class' => 'pd-resizable-panel or-side', 'style' => '--pd-size: 31', 'data-min' => '25'], $panel),
    ]),
    pd\tag('dialog', ['class' => 'pd-drawer', 'id' => 'order-drawer', 'data-side' => 'bottom', 'closedby' => 'any', 'aria-label' => 'Order'], pd\tag('div', ['class' => 'pd-drawer-body', 'id' => 'order-drawer-body'], '')),
    pd\alert_dialog('order-delete', 'Delete this order?', 'Its papers and remarks go with it. This cannot be undone.', 'Delete order', true, 'trash'),
];

echo screen\page('orders', 'Orders', screen\frame('orders', ['Home' => 'dashboard', 'Orders' => null], $main, true));
