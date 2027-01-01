<?php
// Workspace: a plan with a Gantt and a calendar, notices, a chat and a review, on tabs that become a bottom bar on a phone.
declare(strict_types=1);
require __DIR__ . '/_app.php';
require_once __DIR__ . '/../paradise-play.php';

const TODAY = '2027-01-12';
const VIEWS = ['plan' => ['Plan', 'calendar'], 'news' => ['Notices', 'bell'], 'talk' => ['Chat', 'message-2'], 'review' => ['Review', 'git-compare']];
const EVENTS = [
    ['id' => 'e1', 'title' => 'Toolbox talk', 'date' => '2027-01-04', 'tone' => 'info'],
    ['id' => 'e2', 'title' => 'Crane check', 'date' => '2027-01-08', 'tone' => 'warning'],
    ['id' => 'e3', 'title' => 'Pressure test, line 12', 'date' => '2027-01-12', 'tone' => 'primary'],
    ['id' => 'e4', 'title' => 'Welder ticket renewal', 'date' => '2027-01-12', 'tone' => 'destructive'],
    ['id' => 'e5', 'title' => 'Site visit', 'date' => '2027-01-12', 'tone' => 'success'],
    ['id' => 'e6', 'title' => 'Shutdown window', 'date' => '2027-01-18', 'end' => '2027-01-21', 'tone' => 'warning'],
    ['id' => 'e7', 'title' => 'Handover', 'date' => '2027-01-28', 'tone' => 'success'],
];
const TASKS = [
    ['id' => 't1', 'name' => 'Bevels', 'start' => '2027-01-06', 'end' => '2027-01-09', 'tone' => 'success'],
    ['id' => 't2', 'name' => 'Fit-up line 12', 'start' => '2027-01-09', 'end' => '2027-01-13', 'tone' => 'primary'],
    ['id' => 't3', 'name' => 'Weld spools', 'start' => '2027-01-11', 'end' => '2027-01-17', 'tone' => 'primary'],
    ['id' => 't4', 'name' => 'Radiography', 'start' => '2027-01-16', 'end' => '2027-01-18', 'tone' => 'info'],
    ['id' => 't5', 'name' => 'Paint', 'start' => '2027-01-19', 'end' => '2027-01-22', 'tone' => 'warning'],
];
const NOTICES = [
    ['id' => 'n1', 'title' => 'Joint J-14 passed', 'text' => 'Inspector signed the sheet', 'at' => '2027-01-12T09:40:00'],
    ['id' => 'n2', 'title' => 'Rod stock is low', 'text' => 'Storekeeper asks to reorder', 'at' => '2027-01-12T08:05:00'],
    ['id' => 'n3', 'title' => 'Drawing revised', 'text' => 'Line 12, revision C', 'at' => '2027-01-11T16:20:00'],
    ['id' => 'n4', 'title' => 'Permit closed', 'text' => 'Hot work in bay 2', 'at' => '2027-01-11T11:00:00', 'read' => true],
    ['id' => 'n5', 'title' => 'New shift plan', 'text' => 'From Monday', 'at' => '2027-01-08T14:30:00', 'read' => true],
];
const TALK = [
    ['id' => 'm1', 'from' => 'Fitter', 'time' => '09:12', 'text' => 'Spool 3 is tacked. Can someone check the gap?', 'reactions' => [['emoji' => '👍', 'count' => 2]]],
    ['id' => 'm2', 'from' => 'Welder', 'time' => '09:15', 'text' => 'On my way. Root pass right after.', 'reactions' => [['emoji' => '🔧', 'count' => 1]]],
    ['id' => 'm3', 'from' => 'You', 'mine' => true, 'time' => '09:20', 'text' => 'Procedure is updated, see the review tab.', 'reactions' => [['emoji' => '✅', 'count' => 3, 'mine' => true]]],
];
const LOG = "08:02 INFO  shift started, bay 2\n08:14 INFO  preheat on joint J-14\n08:31 WARN  preheat below 100 C, waiting\n08:40 INFO  preheat reached 112 C\n09:05 ERROR gas flow stopped on station 3\n09:09 INFO  gas bottle changed, flow restored\n09:48 OK    root pass accepted";
const BEFORE = "process: stick\npreheat_c: 80\ninterpass_max_c: 250\nroot: 2.5 mm rod\nfill: 3.2 mm rod\ncheck: visual";
const AFTER = "process: TIG root, stick fill\npreheat_c: 100\ninterpass_max_c: 250\nroot: 2.4 mm wire\nfill: 3.2 mm rod\ncheck: visual\ncheck: radiography";

$unread = count(array_filter(NOTICES, static fn($n) => empty($n['read'])));
$say = static fn(string $id, string $from, string $time, mixed $text, bool $mine, array $reactions) => pd\chat_bubble($from, $time, [
    $text,
    pd\reactions("r-$id", $reactions, label: "Reactions to $from at $time", class: 'ws-react'),
], $mine);

$panel = static fn(string $view, mixed $body, string $class = '') => pd\tag('div', ['class' => trim("ws-panel $class"), 'data-panel' => $view, 'hidden' => $view !== 'plan'], $body);

$segments = [];
foreach (VIEWS as $value => [$label, $picture]) {
    $segments[$value] = ['label' => $label, 'icon' => $picture];
}

$main = [
    screen\heading('Workspace', pd\theme_switcher(iconOnly: true, size: 'sm', paint: true), 'The week of the piping team'),
    pd\segmented_control('section', 'Section', $segments, 'plan', id: 'ws-views'),
    $panel('plan', [
        pd\card('Schedule', pd\gantt('Schedule of line 12', TASKS, today: TODAY), 'Drag a bar, or use the arrow keys'),
        pd\card('Calendar', pd\month_calendar(EVENTS, '2027-01', TODAY)),
    ]),
    $panel('news', pd\notification_list(NOTICES, now: '2027-01-12T00:00:00'), 'ws-narrow'),
    $panel('talk', pd\card('Line 12', [
        pd\tag('div', ['id' => 'ws-talk'], array_map(static fn($m) => $say($m['id'], $m['from'], $m['time'], $m['text'], $m['mine'] ?? false, $m['reactions']), TALK)),
        pd\chat_composer(id: 'ws-composer'),
        pd\tag('template', ['id' => 'ws-said'], $say('new', 'You', 'Now', pd\tag('span', ['class' => 'ws-words'], ''), true, [])),
    ], 'Fitter, welder and you', class: 'ws-talk'), 'ws-narrow'),
    $panel('review', [
        pd\diff_view('weld-procedure.yaml', BEFORE, AFTER),
        pd\code_block('bay-2.log', LOG, tones: static fn(string $line) => str_contains($line, ' ERROR ') ? 'error' : (str_contains($line, ' WARN ') ? 'warning' : (str_contains($line, ' OK ') ? 'success' : null)), class: 'ws-log'),
    ], 'ws-review'),
    pd\save_bar('clean', class: 'ws-save', id: 'ws-save'),
    pd\tag('div', ['class' => 'ws-phone'], [
        pd\bottom_bar_space(),
        pd\bottom_bar(array_map(static fn(string $view) => pd\bottom_bar_item(VIEWS[$view][0], VIEWS[$view][1], $view === 'plan', $view === 'news' ? $unread : 0, 'unread', ...['data-view' => $view]), array_keys(VIEWS)), 'Sections'),
    ]),
];

echo screen\page('workspace', 'Workspace', screen\frame('workspace', ['Home' => 'dashboard', 'Workspace' => null], $main), play: true);
