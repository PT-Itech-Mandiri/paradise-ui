<?php
declare(strict_types=1);

namespace pd;

/** Puts a declaration of a part before a style of yours. @param array<int|string, mixed> $attrs @return array<int|string, mixed> */
function with_style(string $style, array $attrs): array
{
    $attrs['style'] = implode(';', array_filter([$style, $attrs['style'] ?? null]));
    return $attrs;
}

/** A card printed as a picture: $face is your own HTML, as pd\html('<svg …>'). */
function card_face(mixed $face, mixed ...$attrs): Html
{
    return tag('span', with_class('pd-card-face', $attrs), $face);
}

/**
 * A hand of cards, of which one may be chosen: radio buttons under one name, so it is sent with a form.
 *
 * @param list<array{id: string, name: string, face: mixed, disabled?: bool}> $cards
 */
function card_fan(string $label, array $cards, ?string $name = null, ?string $value = null, bool $open = true, float $ratio = 5 / 7, int $size = 168, ?string $id = null, mixed ...$attrs): Html
{
    $name ??= id_of($label);
    $inside = array_map(static fn(array $c): Html => tag('label', ['class' => 'pd-fan-card', 'data-id' => $c['id'], 'data-name' => $c['name'], 'data-off' => $c['disabled'] ?? false], [
        tag('span', ['class' => 'pd-fan-face'], $c['face']),
        tag('input', ['type' => 'radio', 'name' => $name, 'value' => $c['id'], 'checked' => $c['id'] === $value, 'disabled' => $c['disabled'] ?? false, 'aria-label' => $c['name']]),
        tag('span', ['class' => 'pd-fan-chosen', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-fan-at', 'aria-hidden' => 'true'], ''),
    ]), $cards);
    return tag('div', with_class('pd-fan', $attrs) + ['id' => $id, 'role' => 'radiogroup', 'aria-label' => $label, 'data-ratio' => $ratio, 'data-size' => $size, 'data-gathered' => !$open], $inside);
}

/**
 * A pile of cards to leaf through.
 *
 * @param list<array{id: string, name: string, face: mixed}> $cards
 */
function card_stack(string $label, array $cards, int $index = 0, float $ratio = 5 / 7, int $size = 248, string $before = 'Card before', string $next = 'Next card', mixed ...$attrs): Html
{
    $n = count($cards);
    $top = $cards[$n ? (($index % $n) + $n) % $n : 0] ?? null;
    $inside = array_map(static fn(array $c): Html => tag('div', ['class' => 'pd-card-stack-card', 'data-id' => $c['id'], 'data-name' => $c['name']], card_face($c['face'])), $cards);
    return tag('div', with_class('pd-card-stack', $attrs) + ['role' => 'group', 'aria-roledescription' => 'pile of cards', 'aria-label' => $label, 'data-ratio' => $ratio, 'data-size' => $size, 'data-index' => $index], [
        tag('div', ['class' => 'pd-card-stack-room'], tag('div', ['class' => 'pd-card-stack-pile'], $inside)),
        tag('div', ['class' => 'pd-card-stack-bar'], [
            icon_button($before, 'chevron-left', 'outline'),
            tag('p', ['aria-live' => 'polite'], [
                tag('span', ['class' => 'pd-card-stack-name'], $top['name'] ?? ''),
                tag('span', ['class' => 'pd-card-stack-count'], $top === null ? 'No cards' : ((($index % $n) + $n) % $n + 1) . " of $n"),
            ]),
            icon_button($next, 'chevron-right', 'outline'),
        ]),
    ]);
}

/** A card one can pick up and turn round. $edge is the colour of it seen from the side. */
function card_inspector(string $name, mixed $front, mixed $back, mixed $note = null, mixed $actions = null, float $ratio = 5 / 7, int $size = 400, string $edge = '#efe6d2', string $turn_label = 'Turn it over', string $put_label = 'Put it back', ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of("look-$name");
    $under = $note === null && $actions === null ? 190 : 250;
    $sheets = array_map(static fn(int $z): Html => tag('span', ['class' => 'pd-inspector-sheet', 'aria-hidden' => 'true', 'style' => "transform:translateZ({$z}px)"], ''), [-1, 0, 1]);
    $walls = array_map(static fn(int $x): Html => tag('span', ['class' => 'pd-inspector-wall', 'aria-hidden' => 'true', 'style' => "left:$x%"], ''), [0, 100]);
    $face = static fn(string $side, mixed $what): Html => tag('div', ['class' => 'pd-inspector-face', 'data-side' => $side, 'aria-hidden' => $side === 'back' ? 'true' : 'false'], [card_face($what), tag('span', ['class' => 'pd-inspector-dark', 'aria-hidden' => 'true'], '')]);
    $stage = tag('dialog', ['class' => 'pd-inspector-stage', 'id' => $id, 'aria-labelledby' => "$id-name", 'aria-describedby' => "$id-how"], [
        tag('h2', ['class' => 'pd-sr-only', 'id' => "$id-name"], $name),
        tag('p', ['class' => 'pd-sr-only', 'id' => "$id-how"], 'Turn the card with the arrow keys. Escape puts it back.'),
        tag('p', ['class' => 'pd-sr-only pd-inspector-side', 'aria-live' => 'polite'], ''),
        tag('div', ['class' => 'pd-inspector-body', 'style' => "--size:{$size}px;--ratio:$ratio;--under:{$under}px"], [
            tag('span', ['class' => 'pd-inspector-shadow', 'aria-hidden' => 'true'], ''),
            tag('div', ['class' => 'pd-inspector-card', 'style' => '--edge-colour:' . $edge], [$sheets, $walls, $face('front', $front), $face('back', $back)]),
        ]),
        tag('div', ['class' => 'pd-inspector-bar'], [
            $note === null ? null : tag('div', ['class' => 'pd-inspector-note'], $note),
            tag('div', ['class' => 'pd-inspector-actions'], [
                button($turn_label, class: 'pd-inspector-turn'),
                $actions,
                button($put_label, 'outline', class: 'pd-inspector-put', commandfor: $id, command: 'close'),
            ]),
        ]),
    ]);
    return tag('div', with_class('pd-inspector', with_style("--ratio:$ratio", $attrs)) + ['data-size' => $size], [
        tag('span', ['class' => 'pd-inspector-hole', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-inspector-lying', 'aria-hidden' => 'true', 'inert' => true], card_face($front)),
        tag('button', ['type' => 'button', 'class' => 'pd-inspector-pick pd-ring', 'aria-label' => "Look at $name", 'commandfor' => $id, 'command' => 'show-modal'], ''),
        $stage,
    ]);
}

/**
 * A deck one decides on, card by card. With a $name every choice is sent with the form: name[id]=left or right. In $done,
 * an element with data-pd-count="right", "left" or "all" is filled with that number.
 *
 * @param list<array{id: string, name: string, face: mixed}> $cards
 */
function swipe_deck(string $label, array $cards, string $left = 'Pass', string $right = 'Keep', mixed $done = null, ?string $name = null, float $ratio = 5 / 7, int $size = 248, string $undo = 'Take the last one back', mixed ...$attrs): Html
{
    $n = count($cards);
    $mark = static fn(string $side, string $word): Html => tag('span', ['class' => 'pd-deck-mark', 'data-side' => $side, 'aria-hidden' => 'true'], $word);
    $inside = [tag('div', ['class' => 'pd-deck-end'], $done ?? 'All decided')];
    foreach ($cards as $i => $c) {
        $inside[] = tag('div', ['class' => 'pd-deck-card', 'data-id' => $c['id'], 'data-name' => $c['name'], 'style' => 'z-index:' . (20 - $i)], [card_face($c['face']), $mark('right', $right), $mark('left', $left)]);
    }
    return tag('div', with_class('pd-deck', $attrs) + ['role' => 'group', 'aria-label' => $label, 'data-left' => $left, 'data-right' => $right, 'data-name' => $name, 'data-ratio' => $ratio, 'data-size' => $size], [
        tag('div', ['class' => 'pd-deck-room'], tag('div', ['class' => 'pd-deck-pile'], $inside)),
        tag('div', ['class' => 'pd-deck-bar'], [
            button([icon('x'), $left], 'outline'),
            icon_button($undo, 'arrow-back-up'),
            button([icon('check'), $right]),
        ]),
        tag('p', ['class' => 'pd-deck-said', 'aria-live' => 'polite'], $n ? "1 of $n" : 'All decided'),
    ]);
}

/** A card with weight. What is in it may be tilt_layer()s. */
function tilt_card(mixed $inside, int $max = 11, float $scale = 1.03, bool $lean = false, bool $disabled = false, string $radius = '18px', mixed ...$attrs): Html
{
    return tag('div', with_class('pd-tilt', with_style("--tilt-radius:$radius", $attrs)) + ['data-max' => $max, 'data-scale' => $scale, 'data-lean' => $lean, 'data-disabled' => $disabled], [
        tag('span', ['class' => 'pd-tilt-shadow', 'aria-hidden' => 'true'], ''),
        tag('div', ['class' => 'pd-tilt-body'], [
            tag('span', ['class' => 'pd-tilt-edge', 'aria-hidden' => 'true'], ''),
            tag('div', ['class' => 'pd-tilt-face'], $inside),
        ]),
    ]);
}

/** Something that stands before a tilt card ($depth above 0) or behind it (below 0), in pixels. */
function tilt_layer(mixed $inside, int $depth = 40, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-tilt-layer', $attrs) + ['data-depth' => $depth], $inside);
}

/** A slab on springs, for a whole card that is one button. */
function tactile_card(mixed $inside, string $tone = 'navy', bool $interactive = true, bool $disabled = false, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-tactile pd-housing', $attrs) + ['role' => $interactive ? 'button' : null, 'tabindex' => $interactive && !$disabled ? '0' : null, 'aria-disabled' => $disabled ? 'true' : null], [
        tag('span', ['class' => 'pd-tactile-ground pd-ground', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-tactile-base', 'aria-hidden' => 'true'], ''),
        tag('div', ['class' => 'pd-tactile-face'], [tag('span', ['class' => 'pd-tactile-strip pd-paint', 'data-tone' => $tone, 'aria-hidden' => 'true'], ''), $inside]),
    ]);
}

/**
 * A slip with a stub to tear off. $attrs go to the stub, which is a button: type: 'submit' sends a form with it. $reset_after
 * is in milliseconds.
 */
function tear_ticket(mixed $inside, string $action, string $hint = 'Tear off to send', string $done = 'Sent', int $reset_after = 0, bool $torn = false, bool $disabled = false, mixed ...$attrs): Html
{
    return tag('div', ['class' => 'pd-ticket', 'data-reset' => $reset_after, 'data-torn' => $torn], [
        tag('div', ['class' => 'pd-ticket-slip'], [$inside, tag('span', ['class' => 'pd-ticket-done', 'aria-hidden' => 'true'], [icon('check'), $done])]),
        tag('div', ['class' => 'pd-ticket-foot'], tag('button', $attrs + ['type' => 'button', 'class' => 'pd-ticket-stub pd-ring pd-hand', 'disabled' => $disabled], [
            tag('span', ['class' => 'pd-ticket-paper', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-ticket-shade', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-ticket-words'], [tag('b', [], $action), tag('small', [], $hint)]),
            tag('span', ['class' => 'pd-ticket-arrow', 'aria-hidden' => 'true'], icon('arrow-down')),
        ])),
        tag('span', ['role' => 'status', 'class' => 'pd-sr-only'], ''),
    ]);
}

/** An in-tray for files. The files are sent with a form under $name, as name[] when more than one fits. */
function paper_tray(string $label, string $hint = 'Drop files here, or click', ?string $name = null, ?string $accept = null, int $max = 10, bool $disabled = false, ?string $id = null, mixed ...$attrs): Html
{
    $name ??= id_of($label);
    return tag('div', with_class('pd-intray pd-housing', $attrs) + ['id' => $id, 'data-max' => $max, 'data-disabled' => $disabled], [
        tag('div', ['class' => 'pd-intray-drop'], [
            tag('span', ['class' => 'pd-intray-back pd-plate', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-intray-slot pd-slot', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-intray-sheets', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-intray-front', 'aria-hidden' => 'true'], [
                tag('span', ['class' => 'pd-intray-grip'], ''),
                tag('span', ['class' => 'pd-intray-words'], [tag('b', [], $label), tag('span', ['class' => 'pd-intray-meta'], $hint)]),
            ]),
            tag('input', ['type' => 'file', 'name' => $max > 1 ? "{$name}[]" : $name, 'multiple' => $max > 1, 'accept' => $accept, 'disabled' => $disabled, 'aria-label' => "$label. $hint"]),
            tag('span', ['class' => 'pd-intray-ring', 'aria-hidden' => 'true'], ''),
        ]),
        tag('div', ['class' => 'pd-intray-list'], [
            tag('p', ['class' => 'pd-intray-none'], 'Nothing in it yet'),
            tag('ul', ['aria-label' => "In $label", 'hidden' => true], ''),
        ]),
        tag('span', ['role' => 'status', 'class' => 'pd-sr-only'], ''),
    ]);
}

/**
 * Yes or no as it is done at a desk: radio buttons that are stamps, so the choice is sent with a form.
 *
 * @param list<array{value: string, label: string, mark: string, tone?: string}> $options
 */
function stamp_pad(string $label, array $options, ?string $name = null, ?string $value = null, ?string $by = null, ?string $on = null, string $empty = 'Not decided yet', bool $disabled = false, ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name ?? $label);
    $name ??= $id;
    $foot = implode(', ', array_filter([$by, $on]));
    $marks = [];
    $stamps = [];
    foreach ($options as $i => $o) {
        $tone = $o['tone'] ?? 'navy';
        $chosen = $o['value'] === $value;
        $font = round(min(23, 190 / max(6, (int) preg_match_all('/./u', $o['mark']))), 2);
        $rect = static fn(float $x, int $w, int $h, float $rx, float $line): Html => tag('rect', ['x' => $x, 'y' => $x, 'width' => $w, 'height' => $h, 'rx' => $rx, 'fill' => 'none', 'stroke' => 'currentColor', 'stroke-width' => $line], '');
        $marks[] = tag('svg', ['class' => 'pd-stamps-mark', 'viewBox' => '0 0 190 74', 'aria-hidden' => 'true', 'data-tone' => $tone, 'data-value' => $o['value'], 'data-mark' => $o['mark'], 'hidden' => !$chosen], [
            // Ink is never even: a mask of noise takes some of it away.
            tag('defs', [], [
                tag('filter', ['id' => "$id-n$i", 'x' => '0', 'y' => '0', 'width' => '1', 'height' => '1'], [
                    tag('feTurbulence', ['type' => 'fractalNoise', 'baseFrequency' => '0.55 0.4', 'numOctaves' => '2', 'seed' => strlen($o['mark'])], ''),
                    tag('feColorMatrix', ['values' => '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 -7 0 0 4.6'], ''),
                ]),
                tag('mask', ['id' => "$id-m$i"], tag('rect', ['width' => '190', 'height' => '74', 'filter' => "url(#$id-n$i)"], '')),
            ]),
            tag('g', ['mask' => "url(#$id-m$i)"], [
                $rect(3, 184, 68, 7, 3.6),
                $rect(8.5, 173, 57, 3.5, 1.2),
                tag('text', ['x' => '95', 'y' => $foot === '' ? 46 : 40, 'text-anchor' => 'middle', 'style' => "font-size:{$font}px"], $o['mark']),
                $foot === '' ? null : tag('text', ['x' => '95', 'y' => '56', 'text-anchor' => 'middle'], $foot),
            ]),
        ]);
        $stamps[] = tag('label', ['class' => 'pd-stamp pd-paint pd-hand', 'data-tone' => $tone], [
            tag('input', ['type' => 'radio', 'name' => $name, 'value' => $o['value'], 'checked' => $chosen, 'disabled' => $disabled]),
            tag('span', ['class' => 'pd-stamp-dent pd-slot', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-stamp-shadow pd-ground', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-stamp-body', 'aria-hidden' => 'true'], array_fill(0, 5, tag('i', [], ''))),
            tag('span', ['class' => 'pd-stamp-label'], $o['label']),
        ]);
    }
    return tag('div', with_class('pd-stamps pd-housing pd-plate', $attrs), [
        tag('div', ['class' => 'pd-stamps-paper'], [
            tag('span', ['class' => 'pd-stamps-label', 'id' => "$id-label"], $label),
            tag('div', ['class' => 'pd-stamps-field'], [tag('span', ['class' => 'pd-stamps-empty', 'aria-hidden' => 'true', 'data-marked' => $value !== null], $empty), $marks]),
        ]),
        tag('div', ['class' => 'pd-stamps-row', 'role' => 'radiogroup', 'aria-labelledby' => "$id-label"], $stamps),
        tag('span', ['role' => 'status', 'class' => 'pd-sr-only'], ''),
    ]);
}

/**
 * A medal that drops on its ribbon. $mark is what is struck on it, as pd\html('<svg …>').
 *
 * @param 'gold'|'silver'|'bronze' $metal
 * @param array{string, string} $ribbon
 */
function medal_reveal(mixed $name, mixed $note = null, mixed $mark = null, string $metal = 'gold', array $ribbon = ['var(--primary)', 'color-mix(in oklab,var(--primary) 55%,#1b1622)'], int $size = 148, bool $confetti = false, mixed ...$attrs): Html
{
    // Flat inks: the rim, the field, the line between them and the edge one sees from the side.
    [$rim, $field, $line, $edge] = match ($metal) {
        'silver' => ['#AEB4BC', '#CDD2D8', '#767E89', '#5E6570'],
        'bronze' => ['#B8703E', '#D4915C', '#81461F', '#683818'],
        default => ['#DFA02B', '#F0C04F', '#A86F14', '#8A5910'],
    };
    $teeth = '';
    for ($i = 0; $i < 48; $i++) {
        $a = $i / 48 * M_PI * 2;
        $r = $i % 2 ? 49.4 : 46.6;
        $teeth .= ($i ? 'L' : 'M') . number_format(sin($a) * $r, 2, '.', '') . ' ' . number_format(-cos($a) * $r, 2, '.', '');
    }
    $teeth .= 'Z';
    $long = (int) round($size * 1.15);
    $path = static fn(array $a): Html => tag('path', $a, '');
    $circle = static fn(array $a): Html => tag('circle', $a, '');
    return tag('figure', with_class('pd-medal', $attrs) + ['data-metal' => $metal, 'data-size' => $size, 'data-confetti' => $confetti], [
        tag('div', ['class' => 'pd-medal-hang', 'style' => "width:{$size}px;height:" . ($long + $size * 0.94) . 'px'], tag('div', ['class' => 'pd-medal-band'], [
            tag('svg', ['viewBox' => '-50 0 100 115', 'aria-hidden' => 'true', 'style' => "height:{$long}px;width:{$size}px"], [
                // Two bands that meet in the ring, the left one behind.
                $path(['d' => 'M-48.200-62H-20.700L9 104H-9Z', 'fill' => $ribbon[1]]),
                $path(['d' => 'M-43-62h3.600L1.500 104h-3Z', 'fill' => $ribbon[0], 'opacity' => '0.55']),
                $path(['d' => 'M48.200-62H20.700L-9 104H9Z', 'fill' => $ribbon[0]]),
                $path(['d' => 'M43-62h-3.600L-1.500 104h3Z', 'fill' => $ribbon[1], 'opacity' => '0.7']),
            ]),
            tag('div', ['class' => 'pd-medal-disc', 'style' => 'top:' . ($long - $size * 0.13) . "px;width:{$size}px;height:{$size}px"], [
                tag('svg', ['viewBox' => '-54 -56 108 112', 'aria-hidden' => 'true'], [
                    $circle(['cy' => '-48', 'r' => '6.500', 'fill' => 'none', 'stroke' => $line, 'stroke-width' => '3.500']),
                    $path(['d' => $teeth, 'fill' => $edge, 'transform' => 'translate(0 3.200)']),
                    $path(['d' => $teeth, 'fill' => $rim]),
                    $circle(['r' => '38.500', 'fill' => $line]),
                    $circle(['r' => '37', 'cy' => '0.900', 'fill' => $field]),
                    $circle(['r' => '33', 'fill' => 'none', 'stroke' => $line, 'stroke-width' => '1', 'stroke-dasharray' => '1 3.300']),
                ]),
                tag('div', ['class' => 'pd-medal-mark', 'style' => "color:$edge"], $mark),
            ]),
        ])),
        tag('figcaption', [], [
            tag('span', ['class' => 'pd-medal-name'], $name),
            $note === null ? null : tag('span', ['class' => 'pd-medal-note'], $note),
        ]),
    ]);
}
