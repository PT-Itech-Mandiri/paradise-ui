<?php
// Product: one flange, drawn from its measures. The size chosen changes the drawing, the stock, the table and the answers.
declare(strict_types=1);
require __DIR__ . '/_app.php';
require_once __DIR__ . '/../paradise-play.php';

// Round numbers for a picture, not for making a flange.
const SIZES = [
    ['nps' => '2 in', 'od' => 152, 'thick' => 19, 'hub' => 78, 'holes' => 4, 'bolt' => 'M16', 'kg' => 2.7, 'stock' => 240],
    ['nps' => '3 in', 'od' => 191, 'thick' => 24, 'hub' => 108, 'holes' => 4, 'bolt' => 'M16', 'kg' => 5.2, 'stock' => 186],
    ['nps' => '4 in', 'od' => 229, 'thick' => 24, 'hub' => 135, 'holes' => 8, 'bolt' => 'M16', 'kg' => 7.5, 'stock' => 312],
    ['nps' => '6 in', 'od' => 279, 'thick' => 25, 'hub' => 192, 'holes' => 8, 'bolt' => 'M20', 'kg' => 11.4, 'stock' => 94],
    ['nps' => '8 in', 'od' => 343, 'thick' => 29, 'hub' => 246, 'holes' => 8, 'bolt' => 'M20', 'kg' => 19.1, 'stock' => 38],
    ['nps' => '10 in', 'od' => 406, 'thick' => 30, 'hub' => 305, 'holes' => 12, 'bolt' => 'M24', 'kg' => 26.3, 'stock' => 0],
];
const FIRST = '4 in';
// Our own icons.
const GLYPHS = [
    'gasket' => ['outline' => 'M-38.2 -25.5L-38.2 -25.5L-38.2 -25.6L-37.4 -26.7L-37.3 -26.8L-36.5 -27.9A45.9 45.9 0 0 1 41.8 -18.9A45.9 45.9 0 0 1 -3.0 45.8A45.9 45.9 0 0 1 -39.0 -24.3ZM18 0.0L18 0.0L18 -0.0L17.9 -0.5L17.9 -0.6L17.9 -1.1A17.9 17.9 0 0 0 -9.4 -15.2A17.9 17.9 0 0 0 -8.9 15.5A17.9 17.9 0 0 0 17.9 0.5ZM32 0L32 0L31.9 2.2L31.6 4.4A32 32 0 0 1 -18.5 26.1A32 32 0 0 1 -14.6 -28.4A32 32 0 0 1 32 -0.0', 'filled' => ''],
    'flange' => ['outline' => 'M-38.2 -25.5L-38.2 -25.5L-38.2 -25.6L-37.4 -26.7L-37.3 -26.8L-36.5 -27.9A45.9 45.9 0 0 1 41.8 -18.9A45.9 45.9 0 0 1 -3.0 45.8A45.9 45.9 0 0 1 -39.0 -24.3ZM18.4 -33.3L18.4 -33.3L18.4 -33.3L18.4 -33.4L18.4 -33.5L18.4 -33.6L18.4 -33.6A4.7 4.7 0 0 0 11.1 -37.1A4.7 4.7 0 0 0 11.5 -29.1A4.7 4.7 0 0 0 18.4 -33.2ZM-9.0 -33.3L-9.0 -33.3L-9.0 -33.3L-9.0 -33.4L-9.0 -33.5L-9.0 -33.6L-9.0 -33.6A4.7 4.7 0 0 0 -16.3 -37.1A4.7 4.7 0 0 0 -16.0 -29.1A4.7 4.7 0 0 0 -9.0 -33.2ZM37.9 -13.8L37.9 -13.8L37.9 -13.8L37.9 -13.9L37.9 -14.0L37.9 -14.1L37.9 -14.1A4.7 4.7 0 0 0 30.6 -17.7A4.7 4.7 0 0 0 31.0 -9.6A4.7 4.7 0 0 0 37.9 -13.7ZM-28.5 -13.8L-28.5 -13.8L-28.5 -13.8L-28.5 -13.9L-28.5 -14.0L-28.5 -14.1L-28.5 -14.1A4.7 4.7 0 0 0 -35.8 -17.7A4.7 4.7 0 0 0 -35.5 -9.6A4.7 4.7 0 0 0 -28.5 -13.7ZM14.5 0.0L14.5 0.0L14.5 -0.0L14.4 -0.4L14.4 -0.5L14.4 -0.9A14.4 14.4 0 0 0 -7.6 -12.3A14.4 14.4 0 0 0 -7.2 12.5A14.4 14.4 0 0 0 14.4 0.4ZM37.9 13.7L37.9 13.7L37.9 13.6L37.9 13.5L37.9 13.5L37.9 13.4L37.9 13.3A4.7 4.7 0 0 0 30.6 9.8A4.7 4.7 0 0 0 31.0 17.9A4.7 4.7 0 0 0 37.9 13.8ZM-28.5 13.7L-28.5 13.7L-28.5 13.6L-28.5 13.5L-28.5 13.5L-28.5 13.4L-28.5 13.3A4.7 4.7 0 0 0 -35.8 9.8A4.7 4.7 0 0 0 -35.5 17.9A4.7 4.7 0 0 0 -28.5 13.8ZM-9.0 33.2L-9.0 33.2L-9.0 33.1L-9.0 33.0L-9.0 32.9L-9.0 32.9L-9.0 32.8A4.7 4.7 0 0 0 -16.3 29.3A4.7 4.7 0 0 0 -16.0 37.3A4.7 4.7 0 0 0 -9.0 33.2ZM18.4 33.2L18.4 33.2L18.4 33.1L18.4 33.0L18.4 32.9L18.4 32.9L18.4 32.8A4.7 4.7 0 0 0 11.1 29.3A4.7 4.7 0 0 0 11.5 37.3A4.7 4.7 0 0 0 18.4 33.2Z', 'filled' => ''],
    'weldneck' => ['outline' => 'M39.5 24.4L39.5 24.4A3.6 3.6 0 0 1 35.8 28L35.9 28.0A111.6 111.6 0 0 0 28.5 28.0L28.5 28.0A0.1 0.1 0 0 0 28.5 28.1L28.5 42.4A3.6 3.6 0 0 1 24.8 46L11.0 46A3.6 3.6 0 0 1 7.5 42.3L7.4 28.6A0.1 0.1 0 0 0 7.3 28.5L-21.4 16.0A0.2 0.2 0 0 0 -21.5 15.9L-35.9 16A3.6 3.6 0 0 1 -39.5 12.3L-39.5 -12.3A3.6 3.6 0 0 1 -35.9 -16L-21.5 -15.9A0.2 0.2 0 0 0 -21.4 -16.0L7.3 -28.5A0.1 0.1 0 0 0 7.4 -28.6L7.5 -42.4A3.6 3.6 0 0 1 11.0 -46L24.8 -46A3.6 3.6 0 0 1 28.5 -42.4L28.5 -28.1A0.1 0.1 0 0 0 28.6 -28L28.7 -28.0A114.2 114.2 0 0 1 36.1 -27.9L36.1 -27.9A3.6 3.6 0 0 1 39.5 -24.4ZM7.5 -28L7.5 -28L7.5 28M28.5 -40L28.5 -40L28.5 40', 'filled' => ''],
    'bolt' => ['outline' => 'M-5.0 21.2L-5.0 21.2A3.6 3.6 0 0 0 -5.0 26.4L-5.0 26.4A83.6 83.6 0 0 1 -1.1 30.3L-1.1 30.3A3.6 3.6 0 0 1 -1.3 35.2L-10.3 44.3A3.6 3.6 0 0 1 -15.4 44.3L-44.3 15.4A3.6 3.6 0 0 1 -44.3 10.3L-35.2 1.3A3.6 3.6 0 0 1 -30.1 1.3L-30.1 1.3A84.5 84.5 0 0 0 -26.2 5.2L-26.2 5.2A3.6 3.6 0 0 0 -21.2 5.0L28.0 -44.3A3.6 3.6 0 0 1 33.1 -44.3L44.3 -33.1A3.6 3.6 0 0 1 44.3 -28.0ZM-24.7 5.9L-24.7 5.9L-5.9 24.7M1.0 -17.3L1.0 -17.3L19.8 -3.5M7.7 -24.0L7.7 -24.0L26.5 -10.2M14.5 -30.7L14.5 -30.7L33.2 -16.9M21.2 -37.5L21.2 -37.5L39.9 -23.6', 'filled' => ''],
    'certificate' => ['outline' => 'M43.3 -41.8L43.3 -41.8A3.6 3.6 0 0 1 47 -38.2L47 16.5A3.6 3.6 0 0 1 43.3 20.1L35.0 20.1A3.7 3.7 0 0 0 31.9 21.7L31.9 21.7A3.7 3.7 0 0 0 30.7 24.9L32.1 37.8A3.6 3.6 0 0 1 26.7 41.3L26.7 41.3A91.0 91.0 0 0 0 21.6 38.2L21.6 38.2A3.6 3.6 0 0 0 18.0 38.3L18.0 38.3A89.1 89.1 0 0 1 13.0 41.4L13.0 41.4A3.6 3.6 0 0 1 7.8 37.8L9.2 24.9A3.8 3.8 0 0 0 7.9 21.6L7.9 21.6A3.6 3.6 0 0 0 4.9 20.1L-43.4 20.1A3.6 3.6 0 0 1 -47 16.5L-47 -38.2A3.6 3.6 0 0 1 -43.4 -41.8ZM25 11.2L25 11.2L25 11.1L25 11.0L25 10.9L24.9 10.8L24.9 10.8A5 5 0 0 0 17.3 6.9A5 5 0 0 0 17.5 15.5A5 5 0 0 0 24.9 11.2ZM36.4 20.1L36.4 20.1A18.7 18.7 0 0 0 20.0 -7.6A18.7 18.7 0 0 0 3.5 20.1M-32 -26.8L-32 -26.8L32 -26.8M-32 -11.8L-32 -11.8L-7 -11.8M-32 3.1L-32 3.1L-12 3.1', 'filled' => ''],
];

/** The flange from the front, or cut in half, drawn from its measures. */
function drawing(array $size, bool $side): pd\Html
{
    $n = static fn(float $v): string => (string) round($v, 2);
    $r = 118;
    $k = $r / ($size['od'] / 2);
    $hub = ($size['hub'] / 2) * $k;
    $bore = $hub * 0.76;
    $face = $hub + ($r - $hub) * 0.3;
    $circle = $hub + ($r - $hub) * 0.62;
    $hole = min(($r - $face) * 0.2, 11);
    $line = ['fill' => 'none', 'stroke' => 'var(--muted-foreground)', 'stroke-width' => '1'];
    $t = $size['thick'] * $k * 1.5;
    $inside = [];
    if ($side) {
        $halves = [];
        foreach ([-1, 1] as $s) {
            $halves[] = pd\tag('g', ['transform' => "scale(1 $s)"], [
                pd\tag('path', ['d' => "M-60 {$n($bore)}V{$n($face)}H-54V{$r}H{$n(-54 + $t)}V{$n($hub * 1.22)}L70 {$n($hub)}V{$n($bore)}Z", 'fill' => 'url(#pr-cut)'], ''),
                pd\tag('rect', ['x' => '-54', 'y' => $n($circle - $hole), 'width' => $n($t), 'height' => $n($hole * 2), 'fill' => 'var(--card)'], ''),
            ]);
        }
        $inside[] = pd\tag('g', ['stroke' => '#4d5661', 'stroke-width' => '1.2', 'stroke-linejoin' => 'round'], [
            pd\tag('rect', ['x' => '-60', 'y' => $n(-$bore), 'width' => '130', 'height' => $n($bore * 2), 'fill' => 'var(--muted)', 'stroke' => 'none'], ''),
            $halves,
            pd\tag('path', ['d' => 'M-100 0H110', 'stroke' => 'var(--muted-foreground)', 'stroke-dasharray' => '12 4 2 4'], ''),
        ]);
    } else {
        $ring = static fn(float $radius, string $fill, string $stroke) => pd\tag('circle', ['r' => $n($radius), 'fill' => $fill, 'stroke' => $stroke], '');
        $holes = [];
        for ($i = 0; $i < $size['holes']; $i++) {
            $a = (($i + 0.5) / $size['holes']) * M_PI * 2;
            $holes[] = pd\tag('circle', ['cx' => $n(cos($a) * $circle), 'cy' => $n(sin($a) * $circle), 'r' => $n($hole), 'fill' => 'var(--card)', 'stroke' => '#69727e'], '');
        }
        $inside[] = pd\tag('g', [], [
            $ring($r, '#a3acb7', '#69727e'),
            $ring($face, '#c6ccd4', '#7b8490'),
            $ring($hub + ($face - $hub) * 0.93, 'none', '#a5adb8'),
            $ring($hub + ($face - $hub) * 0.86, 'none', '#a5adb8'),
            $ring($hub, '#b1b9c3', '#69727e'),
            $ring($bore, 'var(--card)', '#69727e'),
            pd\tag('circle', ['r' => $n($circle), 'stroke-dasharray' => '9 4 2 4'] + $line, ''),
            $holes,
        ]);
    }
    $from = $side ? -54 : 0;
    $inside[] = pd\tag('g', $line, [
        pd\tag('path', ['d' => "M$from -{$r}H160M$from {$r}H160M152 " . (-$r + 3) . 'V' . ($r - 3), 'opacity' => '0.75'], ''),
        pd\tag('path', ['d' => 'M149 ' . (-$r + 9) . 'l3-8 3 8M149 ' . ($r - 9) . 'l3 8 3-8'], ''),
    ]);
    $inside[] = pd\tag('text', ['x' => '164', 'y' => '4', 'font-size' => '13', 'font-weight' => '700', 'fill' => 'var(--foreground)', 'text-anchor' => 'middle', 'transform' => 'rotate(90 164 4)'], (string) $size['od']);
    return pd\tag('svg', [
        'class' => 'pr-flange',
        'data-nps' => $size['nps'],
        'data-view' => $side ? 'side' : 'front',
        'viewBox' => '-190 -150 380 300',
        'role' => 'img',
        'aria-label' => "Weld neck flange {$size['nps']}, {$size['od']} millimetres across, {$size['holes']} holes",
        'hidden' => $size['nps'] !== FIRST || $side,
    ], $inside);
}

$first = SIZES[array_search(FIRST, array_column(SIZES, 'nps'), true)];
$options = $drawings = $rows = [];
foreach (SIZES as $s) {
    $options[$s['nps']] = ['label' => $s['nps'], 'note' => $s['stock'] ? "{$s['stock']} in stock" : 'On order'];
    $drawings[] = [drawing($s, false), drawing($s, true)];
    $cell = static fn(mixed $what, bool $end = true, ?string $class = null) => pd\tag('td', ['data-align' => $end ? 'end' : null, 'data-nowrap' => true, 'class' => $class], $what);
    $rows[] = pd\tag('tr', [
        'data-nps' => $s['nps'],
        'data-od' => $s['od'],
        'data-holes' => $s['holes'],
        'data-bolt' => $s['bolt'],
        'data-kg' => $s['kg'],
        'data-stock' => $s['stock'],
        'data-selected' => $s['nps'] === FIRST,
    ], [
        $cell($s['nps'], false, 'pr-size'),
        $cell($s['od']),
        $cell($s['thick']),
        $cell($s['hub']),
        $cell($s['holes']),
        $cell($s['bolt'], false),
        $cell(number_format($s['kg'], 1) . ' kg'),
        $cell($s['stock'] ?: pd\badge('On order', 'warning')),
    ]);
}
$heads = [];
foreach (['Size' => null, 'Outside' => 'end', 'Thick' => 'end', 'Hub' => 'end', 'Holes' => 'end', 'Bolt' => null, 'Weight' => 'end', 'Stock' => 'end'] as $name => $align) {
    $heads[] = pd\tag('th', ['scope' => 'col', 'data-align' => $align], $name);
}
$table = pd\tag('div', ['class' => 'pd-table-frame'], pd\tag('div', ['class' => 'pd-table-box', 'role' => 'region', 'aria-label' => 'Measures of each size', 'tabindex' => '0'], [
    pd\tag('table', ['class' => 'pd-table', 'aria-label' => 'Measures of each size'], [pd\tag('thead', [], pd\tag('tr', [], $heads)), pd\tag('tbody', [], $rows)]),
]));

$steel = static fn(string $value, string $title, string $text, string $glyph) => pd\tag('label', ['class' => 'pd-choice'], [
    pd\glyph(GLYPHS[$glyph]),
    pd\tag('span', ['class' => 'pd-choice-text'], [pd\tag('span', ['class' => 'pd-choice-title'], $title), $text]),
    new pd\Html('<input' . pd\attrs(['class' => 'pd-radio', 'type' => 'radio', 'name' => 'grade', 'value' => $value, 'checked' => $value === 'carbon']) . '>'),
]);

$question = static fn(string $title, mixed $answer, string $glyph, bool $open = false) => pd\tag('details', ['class' => 'pd-accordion-item', 'name' => 'pr-faq', 'open' => $open], [
    pd\tag('summary', ['class' => 'pd-accordion-trigger'], [pd\glyph(GLYPHS[$glyph]), $title]),
    pd\tag('div', ['class' => 'pd-accordion-content'], $answer),
]);

$paper = static fn(string $name, int $size, string $note) => pd\file_item($name, $size, $note, href: screen\to('product'));

$top = pd\tag('div', ['class' => 'pr-top'], [
    pd\tag('div', ['class' => 'pd-card pr-picture'], [
        pd\tag('div', ['class' => 'pr-views'], [
            pd\toggle_group('Side of the drawing', [
                pd\toggle_button('Front', true, 'front', 'sm', 'cube'),
                pd\toggle_button('Cut', false, 'side', 'sm', 'ruler-measure'),
            ], id: 'pr-view'),
            pd\badge('Not to scale', 'outline'),
        ]),
        new pd\Html('<svg class="pr-defs" aria-hidden="true"><defs><pattern id="pr-cut" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#c9ced6"/><path d="M0 0V6" stroke="#6f7884" stroke-width="1.6"/></pattern></defs></svg>'),
        pd\tag('div', ['id' => 'pr-drawings'], $drawings),
    ]),
    pd\tag('div', ['class' => 'pr-buy'], [
        pd\tag('div', [], [
            pd\tag('h1', ['class' => 'pr-title'], 'Weld neck flange, 150#'),
            pd\tag('p', ['class' => 'sc-muted pr-note'], [
                'Raised face, to ASME B16.5. Fits a ',
                pd\preview_card('pr-gasket', 'spiral gasket', screen\to('product'), pd\tag('span', ['class' => 'pr-card'], [
                    pd\glyph(GLYPHS['gasket']),
                    pd\tag('span', [], [
                        pd\tag('strong', [], ['Spiral gasket ', pd\tag('span', ['class' => 'pr-nps'], FIRST)]),
                        pd\tag('small', [], 'Graphite, 304 ring. 1,240 in stock.'),
                    ]),
                ])),
                ' of the same size.',
            ]),
        ]),
        pd\select('nps', $options, ...['label' => 'Size', 'value' => FIRST, 'id' => 'pr-nps']),
        pd\tag('fieldset', ['class' => 'pd-field pr-steel'], [
            pd\tag('legend', ['class' => 'pd-legend'], pd\tag('span', [], 'Steel')),
            pd\tag('div', ['class' => 'pd-choices'], [
                $steel('carbon', 'Carbon steel', 'ASTM A105, black', 'flange'),
                $steel('stainless', 'Stainless', 'ASTM A182, 304L', 'weldneck'),
            ]),
        ]),
        pd\tag('div', ['class' => 'pr-order'], [
            pd\number_field('pieces', 'Pieces', 12, 1, 999, ...['id' => 'pr-count', 'class' => 'pr-count']),
            pd\button('Add to quotation', icon: 'shopping-cart', id: 'pr-add', class: 'pr-add'),
            pd\toggle_button(null, false, null, 'default', 'heart', 'Keep in my list', ...['class' => 'pr-keep']),
        ]),
        pd\meter('In stock, warehouse 1', $first['stock'], 0, 320, 'success', "{$first['stock']} pieces", id: 'pr-stock'),
    ]),
]);

$about = pd\tabs('pr-about', 'About the flange', [
    'sizes' => ['Sizes', pd\card('Measures', $table, 'Millimetres', flush: true)],
    'facts' => ['Facts', pd\tag('div', ['class' => 'pr-facts'], [
        pd\card(body: [
            pd\description_list([
                'Standard' => 'ASME B16.5',
                'Class' => '150#',
                'Face' => 'Raised, 125 to 250 AARH',
                'Bore' => 'To the schedule of the pipe',
                'Outside' => 'Rust oil, or painted on request',
            ]),
            pd\collapsible('How hot, how much pressure', '19.6 bar at 38 °C, 13.8 bar at 200 °C and 9.7 bar at 325 °C, for group 1.1 steel.', indent: true, class: 'pr-heat'),
        ]),
        pd\tag('div', ['class' => 'pd-accordion'], [
            $question('Can you bore it to my pipe?', 'Yes. Give the schedule in the quotation. It takes two more days.', 'weldneck', true),
            $question('Which bolts do I need?', pd\tag('span', ['id' => 'pr-bolts'], "{$first['holes']} stud bolts {$first['bolt']} with two nuts each, for this size."), 'bolt'),
            $question('Do I get a mill certificate?', 'With every heat, as EN 10204 type 3.1.', 'certificate'),
        ]),
    ])],
    'papers' => ['Papers', pd\tag('div', ['class' => 'pr-papers'], [
        $paper('weld-neck-150.pdf', 1240000, 'Data sheet'),
        $paper('flange-sizes.xlsx', 48000, 'All sizes'),
        $paper('certificate-77A120.pdf', 2410000, 'Mill certificate'),
        $paper('drawings.zip', 8100000, 'STEP and DXF'),
    ])],
    'remarks' => ['Remarks', pd\card(body: pd\comment(
        'Ada Flange',
        'Monday, 14:10',
        'The next 10 inch lot is on the ship. It lands on 11 January.',
        'Purchasing',
        pd\button('Reply', 'ghost', 'sm'),
        pd\comment('Tom Valve', 'Monday, 15:02', 'Noted. I tell Contoso Water that the 10 inch comes in January.', 'Sales'),
    ))],
]);

echo screen\page('product', 'Weld neck flange', screen\frame('product', ['Home' => 'dashboard', 'Products' => 'product', 'Weld neck flange' => null], [$top, $about]), play: true);
