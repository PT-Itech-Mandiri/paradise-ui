<?php
// Settings: profile, notices, look, places and team, each under a tab. Nothing is sent: a press says "Saved".
declare(strict_types=1);
require __DIR__ . '/_app.php';
require_once __DIR__ . '/../paradise-play.php';

const NOTICES = [
    'late' => ['An order is late', 'At once'],
    'asked' => ['A customer asks for a price', 'At once'],
    'stock' => ['Something is below its least stock', 'Once a day'],
    'week' => ['Numbers of the week', 'Monday at 8:00'],
];
const NOTICES_ON = ['late', 'asked', 'week'];
const TEAM = [
    ['Mira Gasket', 'mira@example.com', 'owner'],
    ['Rudi Elbow', 'rudi@example.com', 'stock'],
    ['Tom Valve', 'tom@example.com', 'sales'],
    ['Ada Flange', 'ada@example.com', 'sales'],
];
const ROLES = ['owner' => 'Owner', 'sales' => 'Sales', 'stock' => 'Warehouse', 'look' => 'Only looks'];
const PLACES = [
    ['id' => 'w1', 'label' => 'Warehouse 1', 'note' => '1,240 t', 'children' => [
        ['id' => 'w1a', 'label' => 'Rack A, pipe to 4 in', 'note' => '310 t'],
        ['id' => 'w1b', 'label' => 'Rack B, pipe over 4 in', 'note' => '560 t'],
        ['id' => 'w1c', 'label' => 'Rack C, fittings', 'note' => '370 t'],
    ]],
    ['id' => 'w2', 'label' => 'Warehouse 2', 'note' => '610 t', 'children' => [
        ['id' => 'w2a', 'label' => 'Valves', 'note' => '180 t'],
        ['id' => 'w2b', 'label' => 'Gaskets and bolts', 'note' => '430 t'],
    ]],
    ['id' => 'yard', 'label' => 'Yard', 'note' => '890 t', 'children' => [
        ['id' => 'yp', 'label' => 'Plate', 'note' => '520 t'],
        ['id' => 'yb', 'label' => 'Beam', 'note' => '370 t'],
    ]],
];
const HOME_PARTS = ['numbers' => 'Numbers of the day', 'due' => 'Orders that are due', 'today' => 'What happened today', 'rack' => 'Room in the warehouse'];

$tab = fn(string $icon, string $name) => [pd\icon($icon), $name];

$profile = [
    pd\card(body: pd\form([
        pd\tag('div', ['class' => 'st-picture'], [
            pd\avatar('Mira Gasket', size: 'xl'),
            pd\tag('div', ['class' => 'st-picture-words'], [
                pd\button('Change picture', 'outline', 'sm', 'photo'),
                pd\tag('p', ['class' => 'sc-muted st-small'], 'PNG or JPEG, up to 2 MB'),
            ]),
        ]),
        pd\tag('div', ['class' => 'st-fields'], [
            pd\input('name', 'Name', 'Mira Gasket', wrong: 'Your colleagues need a name', required: true, autocomplete: 'name'),
            pd\input('mail', 'Mail', 'mira@example.com', help: 'Only an owner can change it', type: 'email', readonly: true),
            pd\input_group('phone', 'Phone', before: '+00', optional: true, type: 'tel', autocomplete: 'tel-national', placeholder: '555 0100'),
            pd\select('language', ['en' => 'English', 'id' => 'Bahasa Indonesia'], 'Language', 'en'),
        ]),
        pd\tag('div', ['class' => 'st-end-row'], pd\button('Save profile', type: 'submit')),
    ], id: 'st-profile')),
    pd\card('Leave the company', text: 'Your orders stay with the team.', actions: pd\button('Leave', 'destructive', commandfor: 'st-leave', command: 'show-modal')),
];

$checks = [];
foreach (NOTICES as $id => [$label, $help]) {
    $checks[] = pd\checkbox('notice[]', $label, $id, in_array($id, NOTICES_ON, true), $help);
}
$how = [];
foreach (['mail' => 'Mail', 'computer' => 'On this computer', 'phone' => 'On my phone'] as $id => $label) {
    $how[] = pd\toggle($id, $label, checked: $id !== 'phone');
}
$news = pd\card(
    'Tell me when',
    [
        pd\tag('div', ['class' => 'pd-items', 'role' => 'group', 'aria-label' => 'Tell me when'], $checks),
        pd\separator('How'),
        pd\tag('fieldset', ['class' => 'pd-field st-how'], [pd\tag('legend', ['class' => 'pd-sr-only'], 'How'), pd\tag('div', ['class' => 'pd-items'], $how)]),
        pd\slider('Only between these hours', [8, 17], name: 'hours', max: 24, thumbLabels: ['From', 'To']),
        pd\tag('div', ['class' => 'st-line'], [
            pd\tag('label', ['class' => 'pd-label', 'for' => 'st-at'], 'Numbers of the day at'),
            pd\time_field('at', value: '17:00', id: 'st-at', class: 'st-at'),
        ]),
    ],
    actions: pd\checkbox('all', 'All of them', all: 'notice[]'),
);

$look = pd\card(body: [
    pd\tag('div', ['class' => 'st-line'], [
        pd\tag('span', ['class' => 'st-strong'], 'Light or dark'),
        pd\segmented_control('mode', 'Light or dark', ['light' => ['label' => 'Light', 'icon' => 'sun'], 'dark' => ['label' => 'Dark', 'icon' => 'moon']], 'light'),
    ]),
    pd\choices('start', 'First page', [
        'dashboard' => ['title' => 'Home', 'text' => 'Numbers and what is due'],
        'orders' => ['title' => 'Orders', 'text' => 'Straight to the list'],
        'last' => ['title' => 'Where I was', 'text' => 'The page I left'],
    ], 'dashboard'),
    pd\tag('fieldset', ['class' => 'pd-field'], [
        pd\tag('legend', ['class' => 'pd-legend'], pd\tag('span', [], 'Order of the home page')),
        pd\sortable_list('Order of the home page', array_map(fn($id, $title) => ['id' => $id, 'name' => $title], array_keys(HOME_PARTS), HOME_PARTS)),
    ]),
]);

$places = [
    pd\card('Places', pd\scroll_area(pd\tree('Places', PLACES, 'w1b', ['w1'], id: 'st-tree'), 'Places', class: 'st-scroll'), flush: true),
    pd\card(
        'Rack B, pipe over 4 in',
        pd\tag('div', ['class' => 'sc-col st-place-body'], [
            pd\input('place', 'Name', 'Rack B, pipe over 4 in', id: 'st-place-name'),
            pd\tag('div', ['class' => 'pd-field'], [
                pd\tag('span', ['class' => 'pd-label'], 'Who may change the stock'),
                pd\avatars(array_column(TEAM, 0), 3),
            ]),
            pd\checkbox('count', 'Count it at the end of the year', checked: true),
            pd\button('Save place', class: 'st-own', id: 'st-save-place'),
        ]),
        text: '560 t',
        class: 'st-place',
    ),
];

$rows = [];
foreach (TEAM as [$name, $mail, $role]) {
    $rows[] = pd\list_row(
        $name,
        $role === 'owner' ? "$mail, you" : $mail,
        leading: pd\avatar($name, status: $role === 'stock' ? 'away' : 'online'),
        trailing: pd\select('role-' . pd\id_of($name), ROLES, ...['value' => $role, 'size' => 'sm', 'class' => 'st-role', 'disabled' => $role === 'owner', 'aria-label' => "Role of $name"]),
    );
}
$team = [
    pd\alert('One invitation is open', 'Sari Weldneck has not answered since Monday.'),
    pd\card('People', pd\item_list($rows), actions: pd\button('Invite', size: 'sm'), footer: '4 of 10 places are taken', flush: true, class: 'st-people'),
];

$main = [
    screen\heading('Settings'),
    pd\tabs('st', 'Settings', [
        'me' => [$tab('user', 'Profile'), pd\tag('div', ['class' => 'st-panel'], $profile)],
        'news' => [$tab('bell', 'Notices'), pd\tag('div', ['class' => 'st-panel st-news'], $news)],
        'look' => [$tab('palette', 'Look'), pd\tag('div', ['class' => 'st-panel st-look'], $look)],
        'places' => [$tab('building-warehouse', 'Places'), pd\tag('div', ['class' => 'st-places'], $places)],
        'team' => [$tab('users', 'Team'), pd\tag('div', ['class' => 'st-panel'], $team)],
    // data-c: the first part that is ready lies in a hidden tab, and the checks wait for one in sight.
    ], ...['data-c' => 'tabs']),
    pd\alert_dialog('st-leave', 'Leave Example Pipe Co.?', 'You lose the way in at once. Only an owner can ask you back.', 'Leave the company', true),
];

echo screen\page('settings', 'Settings', screen\frame('settings', ['Home' => 'dashboard', 'Settings' => null], $main), play: true);
