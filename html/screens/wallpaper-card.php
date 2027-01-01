<?php
// A wallpaper of the brand: choose a pair of colours and a screen, copy its recipe or save it.
declare(strict_types=1);
require __DIR__ . '/_app.php';
require_once __DIR__ . '/../paradise-play.php';

/** The art of the wallpaper: id => name, ground, accent, shape, what is on it. */
const PAIRS = [
    'navyYellow' => ['Navy & Yellow', '#22426F', '#F5C400', '#2E568D', '#FFFFFF'],
    'creamRed' => ['Cream & Red', '#F3E9D6', '#D8141C', '#E6D7BC', '#15181E'],
    'tealPaper' => ['Teal & Paper', '#1F6F6C', '#FBF6EC', '#288480', '#FFFFFF'],
    'inkOrange' => ['Ink & Orange', '#15181E', '#F26A14', '#242A35', '#F7F3EA'],
];
const TILES = ['M0 0h40v40A40 40 0 0 1 0 0z', 'M40 40a40 40 0 0 1 40-40v40z', 'M80 0h40a40 40 0 0 1-40 40z', 'M0 40h40v40a40 40 0 0 1-40-40z', 'M80 40h40v40H80z', 'M40 80h40a40 40 0 0 1-40 40z', 'M0 120a40 40 0 0 1 40-40v40z', 'M80 80a40 40 0 0 1 40 40H80z'];

$vars = fn(array $p) => "--wp-ground:$p[1];--wp-accent:$p[2];--wp-shape:$p[3];--wp-on:$p[4]";

$mosaic = function (string $class, string $box, int $dot): string {
    $out = '<svg class="' . $class . '" aria-hidden="true" viewBox="' . $box . '" preserveAspectRatio="xMidYMid slice"><path d="M0 0h120v120H0z" fill="var(--wp-ground)"/>';
    foreach (TILES as $i => $d) {
        $out .= '<path d="' . $d . '" fill="var(' . ($i % 3 === 1 ? '--wp-accent' : '--wp-shape') . ')"/>';
    }
    return $out . '<circle cx="60" cy="60" r="' . $dot . '" fill="var(--wp-on)"/></svg>';
};

$motif = pd\html('<svg class="wp-motif" aria-hidden="true" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice">'
    . '<circle cx="54" cy="48" r="36" fill="var(--wp-shape)"/><circle cx="54" cy="48" r="16" fill="var(--wp-ground)"/>'
    . '<rect x="128" y="24" width="110" height="24" rx="12" fill="var(--wp-shape)"/><rect x="164" y="12" width="16" height="48" rx="4" fill="var(--wp-accent)" opacity="0.92"/>'
    . '<circle cx="298" cy="54" r="28" fill="var(--wp-accent)" opacity="0.22"/><path d="M24 146h92a24 24 0 0 0 24-24V96" fill="none" stroke="var(--wp-shape)" stroke-width="18" stroke-linecap="round"/>'
    . '<circle cx="204" cy="148" r="14" fill="var(--wp-accent)"/></svg>');

$pair = PAIRS['navyYellow'];
$swatches = [];
foreach (PAIRS as $id => $p) {
    $swatches[] = pd\html('<input type="radio" class="wp-swatch" name="pair" value="' . pd\text($id) . '" aria-label="' . pd\text($p[0]) . '" data-vars="' . pd\text($vars($p)) . '" style="' . pd\text($vars($p)) . '"' . ($id === 'navyYellow' ? ' checked' : '') . '>');
}

$card = pd\tag('section', ['class' => 'pd-card wp-card'], [
    pd\tag('div', ['class' => 'wp-hero', 'style' => $vars($pair), 'data-format' => 'desktop'], [
        $motif,
        pd\tag('div', ['class' => 'wp-words'], [
            pd\tag('span', ['class' => 'wp-size'], [
                pd\icon('photo'),
                pd\tag('span', ['class' => 'wp-pixels'], '3440 × 1440'),
                pd\tag('span', ['class' => 'wp-kind'], '· PNG'),
            ]),
            pd\tag('p', ['class' => 'wp-name'], 'Lobby Mosaic'),
            pd\tag('p', ['class' => 'wp-pair'], $pair[0]),
        ]),
        pd\tag('div', ['class' => 'wp-screen'], pd\tag('span', ['class' => 'wp-device'], [
            pd\tag('span', ['class' => 'wp-glass'], [
                pd\html($mosaic('wp-wide', '0 0 120 72', 9) . $mosaic('wp-tall', '20 0 60 120', 7)),
                pd\icon('player-play-filled', class: 'wp-play'),
            ]),
            pd\tag('span', ['class' => 'wp-neck'], ''),
            pd\tag('span', ['class' => 'wp-foot'], ''),
        ])),
    ]),
    pd\tag('header', ['class' => 'pd-card-header wp-head'], [
        pd\tag('h2', ['class' => 'pd-card-title'], 'Brand Wallpaper Kit'),
        pd\tag('p', ['class' => 'pd-card-text'], 'Pick a brand colour pair and screen shape, then save a crisp still or loop.'),
        pd\tag('div', ['class' => 'pd-card-action'], pd\badge('8 s seamless loop', 'outline')),
    ]),
    pd\tag('div', ['class' => 'pd-card-body sc-col wp-body'], [
        pd\tag('div', ['class' => 'wp-pick'], [
            pd\tag('div', ['class' => 'wp-swatches', 'role' => 'radiogroup', 'aria-label' => 'Wallpaper colour pair'], $swatches),
            pd\segmented_control('format', 'Wallpaper format', ['desktop' => 'Desktop', 'phone' => 'Phone', 'live' => 'Live 8s'], 'desktop', 'sm'),
        ]),
        pd\tag('div', ['class' => 'wp-recipe'], [
            pd\tag('span', ['class' => 'wp-spec'], 'pattern:mosaic:navyYellow'),
            pd\copy_button('pattern:mosaic:navyYellow', 'Copy', size: 'sm', variant: 'ghost', class: 'wp-copy'),
        ]),
    ]),
    pd\tag('footer', ['class' => 'pd-card-footer'], pd\button(pd\tag('span', [], ['Download ', pd\tag('span', ['class' => 'wp-tag'], 'PNG')]), icon: 'download', class: 'wp-save')),
]);

echo screen\page('wallpaper-card', 'Pictures', pd\tag('main', ['class' => 'wp-page', 'data-c' => 'screen'], [
    pd\tag('h1', ['class' => 'pd-sr-only'], 'Pictures'),
    $card,
]), play: true);
