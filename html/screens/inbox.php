<?php
// Inbox: the conversations beside the one that is open; on a phone the list comes first.
declare(strict_types=1);
require __DIR__ . '/_app.php';
require_once __DIR__ . '/../paradise-play.php';

// Invented conversations with invented companies.
const TALKS = [
    ['id' => 'acme', 'name' => 'Acme Refinery', 'about' => 'SO-1042, seamless pipe', 'last' => 'Can it be here before noon?', 'time' => '10:24', 'unread' => 2, 'here' => true],
    ['id' => 'rudi', 'name' => 'Rudi Elbow', 'about' => 'Warehouse', 'last' => 'Rack B is counted', 'time' => '09:51', 'unread' => 1, 'here' => true],
    ['id' => 'contoso', 'name' => 'Contoso Water', 'about' => 'QT-331, butterfly valves', 'last' => 'You: The offer is on its way', 'time' => 'Mon', 'unread' => 0, 'here' => false],
    ['id' => 'ada', 'name' => 'Ada Flange', 'about' => 'Purchasing', 'last' => 'The 10 inch lands on 11 January', 'time' => 'Mon', 'unread' => 0, 'here' => true],
    ['id' => 'north', 'name' => 'Northwind Shipyard', 'about' => 'SO-1047, flanges', 'last' => 'Thank you', 'time' => '22 Dec', 'unread' => 0, 'here' => false],
    ['id' => 'tail', 'name' => 'Tailspin Foods', 'about' => 'New customer', 'last' => '', 'time' => '21 Dec', 'unread' => 0, 'here' => false],
];
// [mine, time, text, state, file]
const SAID = [
    'acme' => [
        [false, '10:02', 'Good morning. Where is our pipe for the yearly stop?'],
        [true, '10:05', 'Good morning! It is on truck 7 now. I send you the packing list.', 'read'],
        [true, '10:06', '36 pipes, 12.4 tons.', 'read', 'SO-1042-packing-list.pdf'],
        [false, '10:21', 'Thanks, that is what we need. The crane is free until 13:00.'],
        [false, '10:24', 'Can it be here before noon?'],
    ],
    'rudi' => [[false, '09:51', 'Rack B is counted. 4 pipes more than the list says.']],
    'contoso' => [[true, 'Mon', 'The offer is on its way', 'read']],
    'ada' => [[false, 'Mon', 'The 10 inch lands on 11 January']],
    'north' => [[false, '22 Dec', 'Thank you']],
];
const FACES = ['👍', '🙏', '✅', '🚚', '📦', '🎉', '👀', '🔧'];

$people = $threads = [];
foreach (TALKS as $t) {
    $first = $t['id'] === 'acme';
    $people[] = pd\tag('button', [
        'type' => 'button',
        'class' => 'ib-talk',
        'data-id' => $t['id'],
        'data-name' => $t['name'],
        'data-about' => $t['about'],
        'data-unread' => $t['unread'] > 0,
        'aria-current' => $first ? 'true' : null,
    ], [
        pd\avatar($t['name'], status: $t['here'] ? 'online' : null),
        pd\tag('span', ['class' => 'ib-words'], [
            pd\tag('span', ['class' => 'ib-line ib-top'], [pd\tag('span', ['class' => 'ib-name'], $t['name']), pd\tag('span', ['class' => 'ib-time'], $t['time'])]),
            pd\tag('span', ['class' => 'ib-line'], [
                pd\tag('span', ['class' => 'ib-last'], $t['last']),
                $t['unread'] ? pd\tag('span', ['class' => 'pd-badge ib-count'], [(string) $t['unread'], pd\tag('span', ['class' => 'pd-sr-only'], ' unread')]) : null,
            ]),
        ]),
    ]);

    $messages = [];
    $before = null;
    foreach (SAID[$t['id']] ?? [] as $m) {
        [$mine, $time, $words] = $m;
        $file = $m[4] ?? null;
        $messages[] = pd\chat_bubble(
            $mine ? 'You' : $t['name'],
            $time,
            [$words, $file === null ? null : pd\file_item($file, 318000, href: screen\to('inbox'), class: 'ib-file')],
            $mine,
            $before !== $mine,
            $m[3] ?? null,
        );
        $before = $mine;
    }
    $threads[] = pd\tag('div', ['class' => 'ib-thread', 'data-of' => $t['id'], 'hidden' => !$first], $messages
        ? [pd\separator('Today', class: 'ib-day'), $messages, $first ? pd\chat_typing('Acme Refinery', class: 'ib-typing') : null]
        : pd\empty_state('Say hello', "You have not written to {$t['name']} yet.", picture: 'joint', class: 'ib-empty'));
}

$loading = [];
for ($i = 0; $i < 4; $i++) {
    $loading[] = pd\tag('div', ['class' => 'ib-ghost'], [
        pd\skeleton('2.25rem', '2.25rem', round: true),
        pd\tag('div', [], [pd\skeleton('66%', '0.875rem'), pd\skeleton(null, '0.75rem')]),
    ]);
}

$faces = [];
foreach (FACES as $f) {
    $faces[] = pd\button($f, 'ghost', 'icon', ...['class' => 'ib-face', 'aria-label' => "Add $f", 'popovertarget' => 'faces', 'popovertargetaction' => 'hide']);
}

$main = pd\tag('div', ['class' => 'ib', 'id' => 'inbox'], [
    pd\tag('section', ['class' => 'ib-list', 'aria-label' => 'Conversations'], [
        pd\tag('div', ['class' => 'ib-head'], [
            pd\tag('h1', ['class' => 'ib-title'], 'Inbox'),
            pd\input_group('find', ...['before' => pd\icon('search'), 'type' => 'search', 'id' => 'ib-find', 'placeholder' => 'Search people', 'aria-label' => 'Search people']),
            pd\segmented_control('which', 'Which conversations', ['all' => 'All', 'unread' => 'Unread'], 'all', 'sm', class: 'ib-which'),
        ]),
        pd\tag('div', ['class' => 'ib-people', 'role' => 'region', 'aria-label' => 'People'], [
            pd\tag('div', ['class' => 'ib-ghosts', 'aria-hidden' => 'true'], $loading),
            pd\tag('div', ['class' => 'ib-rows'], $people),
            pd\tag('div', ['id' => 'ib-nobody', 'hidden' => true], pd\empty_state('Nobody here', picture: 'joint', class: 'ib-empty')),
        ]),
    ]),
    pd\tag('section', ['class' => 'ib-talking', 'aria-label' => 'Conversation with Acme Refinery'], [
        pd\tag('div', ['class' => 'ib-bar'], [
            pd\icon_button('Back to the list', 'arrow-left', class: 'ib-back', id: 'ib-back'),
            pd\tag('span', ['id' => 'ib-face'], pd\avatar('Acme Refinery', status: 'online')),
            pd\tag('div', ['class' => 'ib-who'], [
                pd\tag('h2', ['id' => 'ib-name'], 'Acme Refinery'),
                pd\tag('p', ['id' => 'ib-about'], 'SO-1042, seamless pipe'),
            ]),
            pd\icon_button('Call', 'phone', ...['data-tip' => 'Call']),
            pd\icon_button('Add someone', 'user-plus', ...['data-tip' => 'Add someone']),
        ]),
        pd\tag('div', ['class' => 'ib-messages', 'role' => 'region', 'aria-label' => 'Messages', 'tabindex' => '0'], [
            pd\tag('div', ['class' => 'ib-wait'], pd\spinner()),
            pd\tag('div', ['class' => 'ib-column'], $threads),
        ]),
        pd\tag('form', ['class' => 'ib-write', 'id' => 'ib-write', 'method' => 'post'], [
            pd\icon_button('Add a file', 'paperclip'),
            pd\popover('faces', pd\icon('mood-smile'), pd\tag('div', ['class' => 'ib-faces'], $faces), ...['side' => 'top', 'variant' => 'ghost', 'class' => 'ib-smile', 'data-size' => 'icon', 'aria-label' => 'Faces']),
            pd\textarea('message', ...['rows' => 1, 'id' => 'ib-text', 'class' => 'ib-text', 'placeholder' => 'Write a message', 'aria-label' => 'Your message']),
            pd\icon_button('Send', 'send', 'default', type: 'submit', disabled: true, id: 'ib-send'),
        ]),
    ]),
    pd\tag('template', ['id' => 'ib-mine'], pd\chat_bubble('You', 'Now', '', true, true, 'sent', class: 'ib-new')),
]);

echo screen\page('inbox', 'Inbox', screen\frame('inbox', ['Home' => 'dashboard', 'Inbox' => null], $main, true), play: true);
