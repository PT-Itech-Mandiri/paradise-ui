<?php
declare(strict_types=1);

namespace pd;

/**
 * A tick that is drawn from left to right. $on draws it. A button with data-tick="the id" draws and takes it away.
 * It is decoration: say in words what it means.
 */
function drawn_tick(bool $on = false, mixed ...$attrs): Html
{
    $path = tag('path', ['d' => 'M4.5 12.8l4.9 4.9L19.8 6.6', 'fill' => 'none', 'stroke' => 'currentColor', 'stroke-width' => '3.6', 'stroke-linecap' => 'round', 'stroke-linejoin' => 'round'], '');
    return tag('span', with_class('pd-drawn-tick', $attrs) + ['aria-hidden' => 'true', 'data-on' => $on], tag('span', [], tag('svg', ['viewBox' => '0 0 24 24'], $path)));
}

/**
 * One of our own icons, from its drawing: ['outline' => path, 'filled' => path], on a grid of 104 from -52.
 * With $label it is read aloud, without it is decoration.
 *
 * @param array{outline: string, filled: string} $icon
 */
function glyph(array $icon, bool $filled = false, ?string $label = null, mixed ...$attrs): Html
{
    return tag('svg', with_class('pd-glyph', $attrs) + [
        'viewBox' => '-52 -52 104 104',
        'role' => $label === null ? null : 'img',
        'aria-label' => $label,
        'aria-hidden' => $label === null ? 'true' : null,
        'data-filled' => $filled,
    ], tag('path', ['d' => $filled ? $icon['filled'] : $icon['outline']], ''));
}

/** Rows with a line between them. Put it in a card, or straight on the page. @param list<Html> $rows */
function item_list(array $rows, ?string $label = null, mixed ...$attrs): Html
{
    return tag('ul', with_class('pd-list', $attrs) + ['aria-label' => $label], array_map(static fn(Html $row): Html => tag('li', [], $row), $rows));
}

/**
 * One line of a list. With $href it is a link, with $button a button, and with $control (a switch or a checkbox whose id
 * is $for) the whole row presses the control.
 */
function list_row(
    string $title,
    ?string $text = null,
    ?string $icon = null,
    mixed $leading = null,
    mixed $trailing = null,
    ?string $href = null,
    bool $button = false,
    ?Html $control = null,
    ?string $for = null,
    ?bool $chevron = null,
    bool $disabled = false,
    mixed ...$attrs,
): Html {
    $leads = $href !== null || $button;
    $lead = $leading ?? ($icon === null ? null : icon($icon));
    $small = $text === null ? null : tag('small', [], $text);
    $name = $control === null ? tag('b', [], $title) : tag('label', ['for' => $for], $title);
    $inside = [
        $lead === null ? null : tag('span', ['class' => 'pd-list-row-lead'], $lead),
        tag('span', ['class' => 'pd-list-row-words'], [$name, $small]),
        $trailing === null ? null : tag('span', ['class' => 'pd-list-row-trail'], $trailing),
        $control,
        $control === null && ($chevron ?? $leads) ? icon('chevron-right', class: 'pd-list-row-chevron') : null,
    ];
    $attrs = with_class('pd-list-row', $attrs);
    if ($control !== null) {
        return tag('div', $attrs + ['data-control' => true, 'data-disabled' => $disabled], $inside);
    }
    if ($href !== null) {
        return tag('a', $attrs + ['href' => $disabled ? null : $href, 'aria-disabled' => $disabled ? 'true' : null, 'data-disabled' => $disabled], $inside);
    }
    return $button
        ? tag('button', $attrs + ['type' => 'button', 'disabled' => $disabled], $inside)
        : tag('div', $attrs + ['data-disabled' => $disabled], $inside);
}

/**
 * A bar of icons that grow under the pointer. Each item is ['id' => ..., 'label' => ..., 'icon' => name, 'href' => ...].
 * Without an href it is a button, and pressing it moves aria-current to it and sends pd:change.
 *
 * @param list<array{id: string, label: string, icon: string, href?: string}> $items
 */
function dock(string $label, array $items, ?string $current = null, int|float $size = 46, int|float $most = 1.55, mixed ...$attrs): Html
{
    $all = [];
    foreach ($items as $it) {
        $same = ['class' => 'pd-dock-item', 'aria-current' => $it['id'] === $current ? 'page' : null];
        $inside = [icon($it['icon']), tag('span', ['class' => 'pd-dock-word'], $it['label'])];
        $all[] = tag('li', ['data-id' => $it['id']], isset($it['href'])
            ? tag('a', $same + ['href' => $it['href']], $inside)
            : tag('button', $same + ['type' => 'button'], $inside));
    }
    $style = "--size: {$size}px; --most: $most";
    return tag('nav', with_class('pd-dock', $attrs) + ['aria-label' => $label, 'style' => $style, 'data-most' => $most], tag('ul', [], $all));
}

/**
 * Drawers on rails: one is open at a time. Each item is ['id' => ..., 'label' => ..., 'note' => ..., 'body' => ...].
 * $room is how deep a tray is, in pixels. A change sends pd:change.
 *
 * @param list<array{id: string, label: string, note?: string, body: mixed}> $items
 */
function drawer_stack(string $label, array $items, ?string $open = null, int $room = 168, ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($label);
    $all = [];
    foreach ($items as $it) {
        $own = "$id-" . id_of($it['id']);
        $is = $it['id'] === $open;
        $all[] = tag('div', ['class' => 'pd-drawer-one', 'data-id' => $it['id'], 'data-open' => $is], [
            tag('h3', [], tag('button', ['type' => 'button', 'class' => 'pd-drawer-front', 'id' => "$own-l", 'aria-expanded' => $is ? 'true' : 'false', 'aria-controls' => $own], [
                tag('span', ['class' => 'pd-drawer-card'], $it['label']),
                isset($it['note']) ? tag('span', ['class' => 'pd-drawer-note'], $it['note']) : null,
                tag('span', ['class' => 'pd-drawer-grip', 'aria-hidden' => 'true'], ''),
            ])),
            tag('div', ['class' => 'pd-drawer-run'], tag('div', ['class' => 'pd-drawer-tray pd-slot', 'id' => $own, 'role' => 'region', 'aria-labelledby' => "$own-l"], tag('div', ['class' => 'pd-drawer-inside'], $it['body']))),
        ]);
    }
    return tag('div', with_class('pd-drawers pd-housing pd-plate', $attrs) + ['id' => $id, 'role' => 'group', 'aria-label' => $label, 'style' => "--room: {$room}px"], tag('div', ['class' => 'pd-drawers-slot pd-slot'], tag('div', ['class' => 'pd-drawers-box'], $all)));
}

/**
 * A dialog as a rolling door. Open it with a button that has commandfor="$id" command="show-modal". A button in $footer
 * closes it with commandfor="$id" command="close". $tone is navy, red, yellow or steel.
 */
function shutter_dialog(
    string $id,
    string $title,
    mixed $body = null,
    ?string $text = null,
    mixed $footer = null,
    string $bay = 'BAY 04',
    string $tone = 'navy',
    string $closeLabel = 'Close shutter',
    bool $showClose = true,
    mixed ...$attrs,
): Html {
    $bolt = tag('span', ['class' => 'pd-shutter-bolt', 'aria-hidden' => 'true'], '');
    $cross = $showClose ? tag('button', ['type' => 'button', 'class' => 'pd-shutter-x', 'aria-label' => $closeLabel, 'commandfor' => $id, 'command' => 'close'], icon('x')) : null;
    $hood = tag('div', ['class' => 'pd-shutter-hood'], [
        tag('span', [], [$bolt, tag('span', ['class' => 'pd-shutter-bay'], $bay)]),
        tag('span', [], [tag('span', ['class' => 'pd-shutter-caution', 'aria-hidden' => 'true'], ''), $cross, $bolt]),
    ]);
    $inside = tag('div', ['class' => 'pd-shutter-scroll'], [
        tag('div', ['class' => 'pd-shutter-header'], [
            tag('h2', ['id' => "$id-title"], $title),
            $text === null ? null : tag('p', ['id' => "$id-text"], $text),
        ]),
        $body === null ? null : tag('div', ['class' => 'pd-shutter-body'], $body),
        $footer === null ? null : tag('div', ['class' => 'pd-shutter-footer'], $footer),
    ]);
    $door = tag('div', ['class' => 'pd-shutter-door'], [tag('div', ['class' => 'pd-shutter-slats', 'aria-hidden' => 'true'], ''), $inside]);
    $rail = tag('div', ['class' => 'pd-shutter-rail', 'aria-hidden' => 'true'], '');
    return tag('dialog', with_class('pd-shutter', $attrs) + [
        'id' => $id,
        'closedby' => 'any',
        'aria-labelledby' => "$id-title",
        'aria-describedby' => $text === null ? null : "$id-text",
        'data-hood' => $tone,
    ], [$hood, tag('div', ['class' => 'pd-shutter-clip'], tag('div', ['class' => 'pd-shutter-roll'], [$door, $rail]))]);
}

/**
 * Full pages that follow each other by themselves. Open it with commandfor="$id" command="show-modal". Each story is
 * ['title' => ..., 'body' => ..., 'seconds' => 5].
 *
 * @param list<array{title: string, body: mixed, seconds?: int|float}> $stories
 */
function story_player(string $id, string $label, array $stories, int $start = 0, mixed ...$attrs): Html
{
    $all = [];
    foreach ($stories as $s) {
        $all[] = tag('section', ['class' => 'pd-story', 'data-title' => $s['title'], 'data-seconds' => $s['seconds'] ?? null], $s['body']);
    }
    return tag('dialog', with_class('pd-stories', $attrs) + ['id' => $id, 'aria-label' => $label, 'data-start' => $start ?: null], [
        $all,
        tag('button', ['type' => 'button', 'class' => 'pd-button', 'data-close' => true, 'commandfor' => $id, 'command' => 'close'], 'Close'),
    ]);
}

/**
 * Things one throws away by hand. Each item is ['id' => ..., 'name' => ..., 'body' => ...]; $cell is the width and height of
 * one. Sends pd:remove and pd:restore.
 *
 * @param list<array{id: string, name: string, body: mixed}> $items
 * @param array{0: int, 1: int} $cell
 */
function drag_to_bin(string $label, array $items, array $cell = [92, 92], ?string $empty = null, mixed ...$attrs): Html
{
    $all = [];
    foreach ($items as $it) {
        $all[] = tag('li', ['data-id' => $it['id'], 'data-name' => $it['name']], $it['body']);
    }
    return tag('div', with_class('pd-bin', $attrs) + [
        'role' => 'group',
        'aria-label' => $label,
        'data-empty' => $empty,
        'style' => '--w: ' . (int) $cell[0] . 'px; --h: ' . (int) $cell[1] . 'px',
    ], tag('ul', ['class' => 'pd-bin-things', 'aria-label' => $label], $all));
}

/** What is stamped on a cover: a title, a line under it, a picture. $back is the one at the end. */
function book_cover(string $title, ?string $note = null, mixed $body = null, bool $back = false, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-book-cover', $attrs) + ['data-back' => $back], tag('div', ['class' => 'pd-book-title'], [
        tag('div', [], $body ?? ''),
        tag('div', [], [tag('h3', [], $title), $note === null ? null : tag('p', [], $note)]),
    ]));
}

/**
 * A page with a heading and room at its foot for its number. $plain leaves out the frame, for a picture that fills the
 * page. $section is the part of the book that begins here, with $color for its tab.
 */
function book_page(
    mixed $body = null,
    ?string $title = null,
    ?string $note = null,
    int $level = 3,
    bool $plain = false,
    ?string $section = null,
    ?string $color = null,
    mixed ...$attrs,
): Html {
    $level = max(2, min(6, $level));
    $head = $title === null ? null : tag('div', ['class' => 'pd-book-heading'], [
        tag("h$level", [], $title),
        $note === null ? null : tag('span', [], $note),
    ]);
    $inside = $plain ? $body : tag('div', ['class' => 'pd-book-sheet'], [$head, $body]);
    return tag('div', with_class('pd-book-page', $attrs) + ['data-section' => $section, 'data-color' => $color], $inside);
}

/** Places on a page in columns and rows. A null stays empty and is still drawn, with its number from $start. @param list<mixed> $places */
function book_slots(array $places, int $columns = 2, int $rows = 2, float $ratio = 5 / 7, int $start = 1, string $emptyLabel = 'Empty place '): Html
{
    $all = [];
    for ($i = 0; $i < $columns * $rows; $i++) {
        $place = $places[$i] ?? null;
        $all[] = tag('li', [], $place ?? tag('span', ['class' => 'pd-book-empty'], [tag('span', ['class' => 'pd-sr-only'], $emptyLabel), (string) ($start + $i)]));
    }
    return tag('ul', ['class' => 'pd-book-slots', 'style' => "--cols: $columns; --rows: $rows; --ratio: $ratio"], $all);
}

/**
 * A book with a cover and pages that bend. $pages are pd\book_page(), $cover and $backCover pd\book_cover(). Without a
 * cover it lies open. $page is the first page in sight: 0 is the closed front. Sends pd:change.
 *
 * @param list<Html> $pages
 */
function flip_book(
    string $label,
    array $pages,
    ?Html $cover = null,
    ?Html $backCover = null,
    ?string $color = null,
    ?string $ink = null,
    float $ratio = 0.74,
    int $maxPage = 400,
    string $view = 'auto',
    ?int $page = null,
    mixed ...$attrs,
): Html {
    $plain = static fn(?string $c): ?string => $c === null ? null : str_replace(';', '', $c);
    $style = [];
    if ($color !== null) {
        $style[] = '--cover: ' . $plain($color);
        $ink ??= '#fff';
    }
    if ($ink !== null) {
        $style[] = '--ink: ' . $plain($ink);
    }
    return tag('div', with_class('pd-book', $attrs) + [
        'role' => 'group',
        'aria-roledescription' => 'book',
        'aria-label' => $label,
        'style' => $style === [] ? null : implode('; ', $style),
        'data-ratio' => $ratio,
        'data-max' => $maxPage,
        'data-view' => $view,
        'data-page' => $page,
    ], [$cover, $pages, $backCover]);
}

/**
 * Packs that are torn open. Each pack is ['id' => ..., 'label' => ..., 'front' => ..., 'cards' => [['id', 'name', 'rarity',
 * 'mark', 'face'], ...]]. $finish is the word on the button after the last pack, null for none. $pick makes the cards at the
 * end buttons that send pd:card.
 *
 * @param list<array{id: string, label: string, front: mixed, cards: list<array{id: string, name: string, rarity?: string, mark?: string, face: mixed}>}> $packs
 * @param array<string, array{label: string, color: string, level: int}>|null $rarities
 */
function pack_opening(array $packs, mixed $back, ?string $finish = null, int $height = 580, float $ratio = 5 / 7, bool $pick = false, ?array $rarities = null, mixed ...$attrs): Html
{
    $all = [];
    foreach ($packs as $pack) {
        $cards = [];
        foreach ($pack['cards'] as $c) {
            $cards[] = tag('li', ['data-id' => $c['id'], 'data-name' => $c['name'], 'data-rarity' => $c['rarity'] ?? null, 'data-mark' => $c['mark'] ?? null], $c['face']);
        }
        $all[] = tag('div', ['class' => 'pd-pack', 'data-id' => $pack['id'], 'data-label' => $pack['label']], [
            tag('div', ['class' => 'pd-pack-front'], $pack['front']),
            tag('ol', ['class' => 'pd-pack-cards'], $cards),
        ]);
    }
    return tag('div', with_class('pd-packs', $attrs) + [
        'data-finish' => $finish,
        'data-height' => $height,
        'data-ratio' => $ratio,
        'data-pick' => $pick,
        'data-rarities' => $rarities === null ? null : json_encode($rarities, JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE),
    ], [$all, tag('div', ['class' => 'pd-pack-back'], $back)]);
}
