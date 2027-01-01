<?php
// Library: this week's pictures in a carousel, all of them in a gallery, the files in a filtered table, and what is beside them.
declare(strict_types=1);
require __DIR__ . '/_app.php';

const COLUMNS = ['name' => 'Name', 'kind' => 'Kind', 'by' => 'Added by', 'size' => 'Size', 'added' => 'Added'];
const DOCS = [
    ['id' => 'd1', 'name' => 'Isometric line 12', 'kind' => 'Drawing', 'by' => 'Fitter', 'size' => 482000, 'added' => '12 Jan'],
    ['id' => 'd2', 'name' => 'Girth weld J-14', 'kind' => 'Photo', 'by' => 'Welder', 'size' => 2140000, 'added' => '11 Jan'],
    ['id' => 'd3', 'name' => 'Pressure test sheet', 'kind' => 'Report', 'by' => 'Inspector', 'size' => 96000, 'added' => '9 Jan'],
    ['id' => 'd4', 'name' => 'Base plate layout', 'kind' => 'Drawing', 'by' => 'Draughter', 'size' => 310000, 'added' => '8 Jan'],
    ['id' => 'd5', 'name' => 'Rack after count', 'kind' => 'Photo', 'by' => 'Storekeeper', 'size' => 1780000, 'added' => '6 Jan'],
];
const FILTERS = ['Kind' => ['Drawing', 'Photo', 'Report'], 'By' => ['Welder', 'Fitter', 'Inspector']];
const NOTE = "Weld check, joint J-14\nProcess: root TIG, fill stick\nPreheat: 100 degrees C\nVisual: passed\nNotes: cap is even, no undercut seen.\n";
const SWATCHES = ['#2563eb' => 'Blue', '#dc2626' => 'Red', '#ca8a04' => 'Yellow', '#16a34a' => 'Green', '#7c3aed' => 'Violet', '#475569' => 'Slate'];
const JOBS = [
    ['id' => 'a', 'name' => 'weld-root.jpg', 'status' => 'running', 'progress' => 35, 'note' => '2.1 MB'],
    ['id' => 'b', 'name' => 'line-12.pdf', 'status' => 'queued', 'note' => '480 KB'],
    ['id' => 'c', 'name' => 'count-sheet.csv', 'status' => 'error', 'error' => 'The connection broke'],
    ['id' => 'd', 'name' => 'fit-up.jpg', 'status' => 'done'],
];

/** Invented pictures of a workshop, drawn here so that nothing is fetched. */
function picture(string $body): string
{
    return 'data:image/svg+xml,' . rawurlencode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">' . $body . '</svg>');
}
function ground(string $fill): string
{
    return "<rect width=\"800\" height=\"600\" fill=\"$fill\"/>";
}
function flange(string $back, string $steel): string
{
    $holes = '';
    for ($i = 0; $i < 8; $i++) {
        $a = $i / 8 * M_PI * 2;
        $holes .= '<circle cx="' . round(400 + cos($a) * 153, 2) . '" cy="' . round(300 + sin($a) * 153, 2) . '" r="22" fill="#1f2937"/>';
    }
    return picture(ground($back) . "<circle cx=\"400\" cy=\"300\" r=\"205\" fill=\"$steel\"/><circle cx=\"400\" cy=\"300\" r=\"100\" fill=\"$back\"/>$holes");
}
function pipes(string $back, string $steel): string
{
    $all = '';
    for ($row = 0; $row < 3; $row++) {
        for ($i = 0; $i < 4; $i++) {
            $x = 160 + $i * 160 + ($row % 2) * 40;
            $y = 180 + $row * 140;
            $all .= "<circle cx=\"$x\" cy=\"$y\" r=\"70\" fill=\"$steel\"/><circle cx=\"$x\" cy=\"$y\" r=\"42\" fill=\"#111827\"/>";
        }
    }
    return picture(ground($back) . $all);
}
function plate(string $back, string $steel): string
{
    return picture(ground($back) . "<path d=\"M110 150h580v300H110z\" fill=\"$steel\"/><path d=\"M110 300h580\" stroke=\"#1f2937\" stroke-width=\"6\" stroke-dasharray=\"24 16\"/><path d=\"M400 150v300\" stroke=\"#1f2937\" stroke-width=\"6\"/>");
}
function seam(bool $done): string
{
    $beads = '';
    for ($i = 0; $done && $i < 34; $i++) {
        $beads .= '<ellipse cx="' . (18 + $i * 23) . '" cy="300" rx="22" ry="34" fill="#b45309" stroke="#78350f" stroke-width="4"/>';
    }
    return picture(ground('#374151') . '<rect y="120" width="800" height="360" fill="#9ca3af"/><rect y="285" width="800" height="30" fill="#1f2937"/>' . $beads);
}

$pictures = array_map(static fn(array $p) => ['src' => $p[0], 'alt' => $p[1], 'name' => "$p[2].svg", 'caption' => $p[1]], [
    [flange('#dbeafe', '#64748b'), 'Blind flange on the bench', 'flange-bench'],
    [pipes('#fef3c7', '#78716c'), 'Pipe ends in the rack', 'rack-ends'],
    [plate('#dcfce7', '#6b7280'), 'Marked plate before the cut', 'plate-marks'],
    [seam(true), 'Finished girth weld', 'girth-weld'],
    [flange('#fee2e2', '#475569'), 'Slip-on flange, fitted', 'flange-fit'],
    [pipes('#e0e7ff', '#94a3b8'), 'Bundle ready to move', 'bundle'],
    [plate('#f3e8ff', '#57534e'), 'Base plate layout', 'base-plate'],
    [seam(false), 'Fit-up before welding', 'fit-up'],
    [flange('#ccfbf1', '#525252'), 'Orifice flange set', 'orifice-set'],
    [pipes('#ffedd5', '#737373'), 'Returned offcuts', 'offcuts'],
]);

$week = pd\card('This week', [
    pd\carousel('This week', array_slice($pictures, 0, 5), thumbnails: true, class: 'lib-week'),
], 'Press a picture to look closer');

$chips = [pd\filter_chip('Kind', 'Photo')];
$choices = [];
foreach (FILTERS as $name => $values) {
    foreach ($values as $value) {
        $choices[] = pd\filter_choice($name, $value, $name === 'Kind' && $value === 'Photo');
    }
}
$columns = [];
$heads = [];
foreach (COLUMNS as $id => $label) {
    $columns[] = ['id' => $id, 'label' => $label, 'locked' => $id === 'name'];
    $heads[$id] = ['head' => $label, 'cell' => fn($d) => $id === 'size' ? pd\file_size($d['size']) : $d[$id]];
}
$heads['name']['cell'] = fn($d) => pd\tag('span', ['data-kind' => $d['kind'], 'data-by' => $d['by']], $d['name']);

$files = pd\card(
    'Files',
    [
        pd\filter_bar($chips, pd\filter_add('lib-add', $choices), pd\filter_clear()),
        pd\table('Files', $heads, DOCS, id: 'lib-table'),
        pd\empty_state('No file fits', picture: 'joint', class: 'lib-empty', hidden: true),
    ],
    actions: pd\popover('lib-columns', [pd\icon('columns-3'), 'Columns'], pd\column_chooser('lib-cols', $columns, 'lib-table'), ...['align' => 'end', 'data-size' => 'sm']),
    class: 'lib-files',
);

$colour = pd\card(
    'Label colour',
    pd\color_picker('colour', '#2563eb', SWATCHES, id: 'lib-colour'),
    actions: pd\copy_button('#2563eb', label: 'Copy the colour', id: 'lib-copy'),
);

$main = [
    screen\heading('Library', pd\button('Add files', icon: 'upload', id: 'lib-upload'), 'Pictures, drawings and reports of the workshop'),
    // data-ready: the checks wait for the first such element to be seen, and the gallery's closed dialog would be it.
    pd\tag('div', ['class' => 'lib-grid', 'data-ready' => true], [
        pd\tag('div', ['class' => 'lib-col'], [
            $week,
            pd\card('All pictures', pd\gallery('All pictures', $pictures, 8, 'pictures')),
            $files,
        ]),
        pd\tag('div', ['class' => 'lib-col'], [
            pd\upload_dock('lib-uploads', JOBS, ['cancel', 'retry', 'remove']),
            pd\card('Before and after', pd\image_compare(
                ['src' => seam(false), 'alt' => 'The joint before welding', 'label' => 'Fit-up'],
                ['src' => seam(true), 'alt' => 'The joint after welding', 'label' => 'Welded'],
                class: 'lib-compare',
            ), 'Pull the line across'),
            pd\file_preview('joint-14-check.txt', 'data:text/plain,' . rawurlencode(NOTE), size: strlen(NOTE), text: NOTE),
            $colour,
        ]),
    ]),
    pd\lightbox('week', label: 'This week'),
];

echo screen\page('library', 'Library', screen\frame('library', ['Home' => 'dashboard', 'Library' => null], $main));
