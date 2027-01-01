<?php
// Work items as rows: filter them, choose them, and move one on to its next state.
declare(strict_types=1);
require __DIR__ . '/_app.php';
require_once __DIR__ . '/../paradise-play.php';

/** state => name, icon */
const STATES = ['backlog' => ['Backlog', 'circle-dashed'], 'progress' => ['In progress', 'circle-dot'], 'review' => ['In review', 'clock'], 'done' => ['Done', 'circle-check-filled']];
/** priority => name, variant of the badge, icon */
const PRIORITIES = ['urgent' => ['Urgent', 'destructive', 'alert-triangle'], 'high' => ['High', 'warning', 'flag-filled'], 'medium' => ['Medium', 'info', 'flag-filled'], 'low' => ['Low', 'neutral', 'flag-filled']];
const ITEMS = [
    ['SP-412', 'Verify mill test certificate batch 26B before loading bay 3', 'progress', 'urgent', ['Quality', 'Yard'], 'Sari Weldneck', 'Today', 4],
    ['SP-415', 'Update 12 in S80 seamless pipe weight table on quotation form', 'review', 'high', ['Catalogue', 'Pricing'], 'Budi Reducer', 'Tomorrow', 2],
    ['SP-419', 'Schedule crane inspection for rack row B and west gate', 'backlog', 'medium', ['Safety'], 'Mira Gasket', '18 Jan', 1],
    ['SP-407', 'Confirm flange gasket kit count for Port Example delivery', 'done', 'low', ['Dispatch'], 'Rudi Elbow', '14 Jan', 3],
];

$rows = [];
foreach (ITEMS as [$id, $title, $state, $priority, $labels, $who, $due, $comments]) {
    [$name, $icon] = STATES[$state];
    [$level, $variant, $mark] = PRIORITIES[$priority];
    $rows[] = pd\tag('li', ['class' => 'wi-row', 'data-id' => $id, 'data-state' => $state, 'data-selected' => $id === 'SP-412'], [
        pd\html('<input type="checkbox" class="pd-checkbox wi-pick" aria-label="Select ' . pd\text($id) . '"' . ($id === 'SP-412' ? ' checked' : '') . '>'),
        pd\tag('button', ['type' => 'button', 'class' => 'wi-state', 'aria-label' => "$id status: $name. Activate to advance"], pd\icon($icon)),
        pd\tag('span', ['class' => 'wi-id'], $id),
        pd\tag('span', ['class' => 'wi-title'], $title),
        pd\tag('div', ['class' => 'wi-meta'], [
            array_map(static fn(string $l) => pd\tag_item($l), $labels),
            pd\badge([pd\icon($mark), $level], $variant, class: 'wi-priority'),
            pd\tag('span', ['class' => 'wi-note sc-num'], [pd\icon('message-circle'), (string) $comments]),
            pd\tag('span', ['class' => 'wi-note wi-due'], [pd\icon('calendar'), $due]),
            pd\avatar($who, size: 'sm'),
        ]),
    ]);
}

$list = pd\tag('section', ['class' => 'pd-card wi-card'], [
    pd\tag('header', ['class' => 'wi-head'], [
        pd\tag('div', [], [
            pd\tag('h2', ['class' => 'pd-card-title'], 'Sprint 14 · Yard operations'),
            pd\tag('p', ['class' => 'pd-card-text', 'aria-live' => 'polite', 'id' => 'wi-count'], '4 items shown, 1 selected'),
        ]),
        pd\tag('div', ['class' => 'sc-row'], [
            pd\segmented_control('filter', 'Filter work items', ['all' => 'All', 'open' => 'Open', 'done' => 'Done'], 'all', 'sm'),
            pd\button('New item', size: 'sm', icon: 'plus', id: 'wi-new'),
        ]),
    ]),
    pd\tag('ul', ['class' => 'wi-list', 'aria-label' => 'Work items'], $rows),
]);

echo screen\page('work-item-row', 'Work items', pd\tag('main', ['class' => 'wi-page', 'data-c' => 'screen'], [
    pd\tag('h1', ['class' => 'pd-sr-only'], 'Work items'),
    $list,
]), play: true);
