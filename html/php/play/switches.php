<?php
declare(strict_types=1);

namespace pd;

/** The mains switch of a machine. It is a checkbox, so it is sent with a form. */
function rocker_switch(string $name, string $label, ?string $hint = null, string $tone = 'ink', bool $checked = false, string|int $value = '1', ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name);
    $input = tag('input', $attrs + ['type' => 'checkbox', 'role' => 'switch', 'id' => $id, 'name' => $name, 'value' => $value, 'checked' => $checked, 'aria-describedby' => $hint === null ? null : "$id-hint"]);
    $face = static fn(string $first, string $second): Html => tag('span', [], [tag('span', ['class' => $first], ''), tag('span', ['class' => $second], '')]);
    $key = tag('span', ['class' => 'pd-rocker-key pd-slot pd-paint pd-hand', 'data-tone' => $tone], [
        $input,
        tag('span', ['class' => 'pd-rocker-side', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-rocker-face', 'aria-hidden' => 'true'], [$face('pd-rocker-lamp', 'pd-rocker-top'), $face('pd-rocker-ring', 'pd-rocker-low')]),
    ]);
    $words = tag('label', ['class' => 'pd-control-words', 'for' => $id], [
        tag('b', [], $label),
        $hint === null ? null : tag('small', ['id' => "$id-hint"], $hint),
    ]);
    return tag('div', ['class' => 'pd-rocker pd-housing'], [tag('span', ['class' => 'pd-rocker-plate pd-plate'], $key), $words]);
}

/** A slide switch: a ribbed cap in a deep slot. It is a checkbox, so it is sent with a form. */
function toggle_switch_3d(string $name, ?string $label = null, string $tone = 'teal', bool $checked = false, string|int $value = '1', ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name);
    $input = tag('input', $attrs + ['type' => 'checkbox', 'role' => 'switch', 'id' => $id, 'name' => $name, 'value' => $value, 'checked' => $checked, 'aria-label' => $label === null ? 'Toggle' : null]);
    $slot = tag('span', ['class' => 'pd-toggle3d-slot pd-slot pd-hand'], [
        $input,
        tag('span', ['class' => 'pd-toggle3d-floors pd-paint', 'data-tone' => $tone, 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-toggle3d-floor'], '')),
        tag('span', ['class' => 'pd-toggle3d-one', 'data-tone' => $tone, 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-toggle3d-zero', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-toggle3d-cap pd-paint pd-cap', 'data-tone' => 'cream', 'aria-hidden' => 'true'], [tag('span', [], ''), tag('span', [], ''), tag('span', [], '')]),
    ]);
    return tag('div', ['class' => 'pd-toggle3d pd-housing'], [$slot, $label === null ? null : tag('label', ['for' => $id], $label)]);
}

/** A key in a socket that goes in when it is chosen and stays in. The box itself is a checkbox. */
function press_checkbox(string $name, string $label, string $tone = 'teal', bool $checked = false, string|int $value = '1', ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name);
    $input = tag('input', $attrs + ['type' => 'checkbox', 'class' => 'pd-sr-only', 'id' => $id, 'name' => $name, 'value' => $value, 'checked' => $checked]);
    $socket = tag('span', ['class' => 'pd-press-socket pd-slot', 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-press-hole'], tag('span', ['class' => 'pd-press-key'], [
        tag('span', ['class' => 'pd-press-top pd-paint', 'data-tone' => 'cream'], ''),
        tag('span', ['class' => 'pd-press-top pd-press-painted pd-paint', 'data-tone' => $tone], tag('span', ['class' => 'pd-sw-tick', 'data-on' => $checked], tag('span', [], ''))),
    ])));
    return tag('label', ['class' => 'pd-press pd-housing pd-hand', 'for' => $id], [$input, $socket, tag('span', [], $label)]);
}

/** What a push button is made of: the shadow, the side and the cap with the words. @param array<int|string, mixed> $words */
function push_body(array $words, mixed $under = null): array
{
    return [
        tag('span', ['class' => 'pd-push-ground pd-ground', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-push-wall', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-push-cap'], [
            $under,
            tag('span', ['class' => 'pd-push-face', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-push-shade', 'aria-hidden' => 'true'], ''),
            tag('span', $words[0], $words[1]),
        ]),
    ];
}

/**
 * A button with a depth. A script that listens for `pd:press` may keep it busy. $square is for an icon alone: give it an
 * aria-label.
 *
 * @param 'sm'|'md'|'lg' $size
 */
function push_button(mixed $text = null, string $tone = 'red', string $size = 'md', ?string $icon = null, bool $square = false, string $type = 'button', mixed ...$attrs): Html
{
    return tag(
        'button',
        with_class('pd-push pd-paint pd-ring pd-hand pd-finger', $attrs) + ['type' => $type, 'data-tone' => $tone, 'data-size' => $size === 'md' ? null : $size, 'data-square' => $square],
        push_body([['class' => 'pd-push-words'], tag('span', ['class' => 'pd-push-idle'], [$icon === null ? null : icon($icon), $text])]),
    );
}

/**
 * Keys side by side in one slot: radios, or with $multiple checkboxes sent as name[]. As a choice of one the first is in when
 * nothing else is said.
 *
 * @param array<int|string, string|array{label: string, icon?: string, iconOnly?: bool, disabled?: bool}> $options
 * @param string|int|list<string|int>|null $value
 */
function key_bank(string $name, string $label, array $options, string|int|array|null $value = null, bool $multiple = false, string $tone = 'red', bool $disabled = false, mixed ...$attrs): Html
{
    $chosen = array_map(strval(...), (array) ($value ?? ($multiple ? [] : [array_key_first($options)])));
    $keys = [];
    foreach ($options as $v => $o) {
        $o = is_array($o) ? $o : ['label' => $o];
        $only = $o['iconOnly'] ?? false;
        $keys[] = tag('label', ['class' => 'pd-key pd-paint pd-hand', 'data-tone' => 'cream', 'title' => $only ? $o['label'] : null], [
            tag('input', [
                'type' => $multiple ? 'checkbox' : 'radio',
                'class' => 'pd-sr-only',
                'name' => $multiple ? $name . '[]' : $name,
                'value' => $v,
                'checked' => in_array((string) $v, $chosen, true),
                'disabled' => $disabled || ($o['disabled'] ?? false),
                'aria-label' => $only ? $o['label'] : null,
            ]),
            tag('span', ['class' => 'pd-key-top pd-cap'], [
                tag('span', ['class' => 'pd-key-lamp pd-paint', 'data-tone' => $tone, 'aria-hidden' => 'true'], [tag('span', [], ''), tag('span', [], '')]),
                isset($o['icon']) ? icon($o['icon']) : null,
                $only ? null : tag('span', ['class' => 'pd-key-word'], $o['label']),
            ]),
        ]);
    }
    return tag('div', with_class('pd-key-bank pd-housing pd-slot', $attrs) + ['role' => $multiple ? 'group' : 'radiogroup', 'aria-label' => $label, 'data-disabled' => $disabled], $keys);
}

/**
 * One key turns the sounds of the controls on and off, three bars set how loud. The browser keeps the choice.
 *
 * @param bool $words say "Sound on" beside the picture
 * @param array{string, string, string} $steps
 */
function sound_key(string $label = 'Click sounds', bool $words = true, string $on = 'Sound on', string $off = 'Turn sound on', string $howLoud = 'How loud', array $steps = ['Low', 'Normal', 'Loud'], mixed ...$attrs): Html
{
    $key = tag('button', ['class' => 'pd-push pd-paint pd-ring pd-hand pd-finger', 'type' => 'button', 'data-tone' => 'cream', 'data-size' => 'sm', 'aria-pressed' => 'false'], push_body([['class' => 'pd-push-words'], tag('span', ['class' => 'pd-push-idle'], [
        icon('volume-off'),
        tag('span', ['class' => 'pd-sound-words' . ($words ? '' : ' pd-sr-only'), 'data-on' => $on, 'data-off' => $off], $off),
    ])]));
    $bars = [];
    foreach (array_values($steps) as $i => $step) {
        $bars[] = tag('button', ['type' => 'button', 'class' => 'pd-ring pd-hand', 'role' => 'radio', 'aria-checked' => 'false', 'aria-label' => $step, 'title' => $step, 'tabindex' => $i === 1 ? '0' : '-1'], tag('span', ['class' => 'pd-slot'], ''));
    }
    return tag('div', with_class('pd-sound-key pd-housing pd-plate', $attrs) + ['role' => 'group', 'aria-label' => $label], [
        $key,
        tag('span', ['class' => 'pd-sound-steps', 'role' => 'radiogroup', 'aria-label' => $howLoud], $bars),
    ]);
}

/**
 * A button under a hinged cover, for what cannot be taken back. It tells `pd:confirm`; with type "submit" and a name it sends
 * its form. Without script no cover is drawn, so the server should ask once more.
 */
function guard_button(string $text, string $cover = 'Lift to unlock', string $done = 'Done', int $wait = 5000, bool $disabled = false, string $type = 'button', ?string $name = null, string|int|null $value = null, string $coverOpen = 'The cover is open.', mixed ...$attrs): Html
{
    $key = push_button($text, type: $type, name: $name, value: $value, disabled: $disabled);
    $lid = tag('button', ['type' => 'button', 'class' => 'pd-guard-lid pd-paint pd-ring pd-hand', 'data-tone' => 'ink', 'aria-expanded' => 'false', 'disabled' => $disabled], [
        tag('span', ['class' => 'pd-guard-face'], [
            tag('span', ['class' => 'pd-guard-hatch', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-guard-title'], $text),
            tag('span', ['class' => 'pd-guard-cover'], [icon('chevron-up'), $cover]),
        ]),
        tag('span', ['class' => 'pd-guard-inside', 'aria-hidden' => 'true'], [tag('span', [], ''), tag('span', [], ''), tag('span', [], '')]),
    ]);
    return tag('div', with_class('pd-guard pd-housing', $attrs) + ['data-wait' => $wait, 'data-done' => $done, 'data-cover-open' => $coverOpen, 'data-disabled' => $disabled], [
        tag('div', ['class' => 'pd-guard-plate pd-plate'], [
            tag('div', ['class' => 'pd-guard-well pd-slot'], $key),
            tag('span', ['class' => 'pd-guard-shadow', 'aria-hidden' => 'true'], ''),
            $lid,
            tag('span', ['class' => 'pd-guard-hinge', 'aria-hidden' => 'true'], [tag('span', [], ''), tag('span', [], '')]),
        ]),
        tag('span', ['class' => 'pd-guard-said pd-sr-only', 'role' => 'status'], ''),
    ]);
}

/**
 * For what cannot be undone: held, it fills. It tells `pd:confirm`; with type "submit" it then sends its form, with its name
 * and value.
 *
 * @param 'sm'|'md'|'lg' $size
 */
function hold_button(string $text, int $time = 1100, string $tone = 'red', string $size = 'md', string $done = 'Done', string $again = 'Press again to confirm', string $hint = 'Hold to confirm', string $type = 'button', ?string $id = null, mixed ...$attrs): Html
{
    $id ??= 'hold-' . id_of($text);
    $words = [
        tag('span', ['class' => 'pd-hold-label'], $text),
        tag('span', ['class' => 'pd-hold-done', 'aria-hidden' => 'true'], [tag('span', ['class' => 'pd-sw-tick', 'aria-hidden' => 'true'], tag('span', [], '')), $done]),
        tag('span', ['class' => 'pd-hold-again', 'aria-hidden' => 'true'], $again),
    ];
    return tag('button', with_class('pd-push pd-hold pd-paint pd-ring pd-hand pd-finger', $attrs) + ['type' => $type, 'data-tone' => $tone, 'data-size' => $size === 'md' ? null : $size, 'data-time' => $time, 'aria-describedby' => "$id-hint"], [
        ...push_body([['class' => 'pd-push-words pd-hold-words'], $words], tag('span', ['class' => 'pd-hold-under', 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-hold-bar'], ''))),
        tag('span', ['class' => 'pd-sr-only', 'id' => "$id-hint"], $hint),
        tag('span', ['class' => 'pd-hold-said pd-sr-only', 'role' => 'status'], ''),
    ]);
}

/**
 * A bolt on a rail, for one step that has to be meant. It tells `pd:unlock`. It is a range, so with a name it is sent with a
 * form: 100 when it is open. $resetAfter is in milliseconds, 0 stays open, which is what a form wants.
 */
function slide_unlock(?string $name = null, string $label = 'Slide to dispatch', string $done = 'Dispatched', string $tone = 'red', int $resetAfter = 2200, bool $disabled = false, string $notYet = 'Not yet', mixed ...$attrs): Html
{
    return tag('div', with_class('pd-slide pd-housing pd-slot pd-hand', $attrs) + ['data-state' => 'locked', 'data-reset' => $resetAfter], [
        tag('input', ['type' => 'range', 'name' => $name, 'min' => '0', 'max' => '100', 'step' => '25', 'value' => '0', 'aria-label' => $label, 'aria-valuetext' => $notYet, 'disabled' => $disabled]),
        tag('span', ['class' => 'pd-slide-floor', 'data-tone' => $tone, 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-slide-fill'], '')),
        tag('span', ['class' => 'pd-slide-teeth', 'aria-hidden' => 'true'], array_map(static fn() => tag('span', [], ''), range(0, 9))),
        tag('span', ['class' => 'pd-slide-words', 'aria-hidden' => 'true'], [$label, icon('chevrons-right')]),
        tag('span', ['class' => 'pd-slide-done', 'aria-hidden' => 'true'], [tag('span', ['class' => 'pd-sw-tick'], tag('span', [], '')), $done]),
        tag('span', ['class' => 'pd-slide-handle pd-paint pd-cap', 'data-tone' => $tone, 'aria-hidden' => 'true'], icon('lock')),
        tag('span', ['class' => 'pd-slide-said pd-sr-only', 'role' => 'status'], ''),
    ]);
}

/** The throw of one breaker: a switch that is a checkbox. @param array<int|string, mixed> $attrs */
function breaker_switch(array $attrs, string $tone): Html
{
    return tag('span', ['class' => 'pd-breaker-switch pd-slot pd-hand'], [
        tag('input', ['type' => 'checkbox', 'role' => 'switch'] + $attrs),
        tag('span', ['class' => 'pd-breaker-one', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-breaker-zero', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-breaker-lever pd-paint', 'data-tone' => $tone, 'aria-hidden' => 'true'], [tag('span', [], ''), tag('span', [], '')]),
    ]);
}

/**
 * Settings that are on or off, as a panel of breakers. A breaker that failed has "tripped", the reason: it stands in the
 * middle until somebody resets it. Each is sent as $name[id]; the main one, when $main is not null, as $mainName.
 *
 * @param list<array{id: string|int, label: string, note?: string, on?: bool, tripped?: ?string, disabled?: bool}> $breakers
 * @param string $stopped %s stands for the reason
 */
function breaker_panel(string $label, array $breakers, ?bool $main = null, string $mainLabel = 'Everything', ?string $mainNote = null, bool $disabled = false, string $name = 'breakers', string $mainName = 'main', string $stopped = 'Stopped: %s', mixed ...$attrs): Html
{
    $id = id_of($name);
    $top = null;
    if ($main !== null) {
        $top = tag('div', ['class' => 'pd-breaker-main'], [
            breaker_switch(['name' => $mainName, 'value' => '1', 'checked' => $main, 'disabled' => $disabled, 'aria-labelledby' => "$id-main"], 'red'),
            tag('span', ['class' => 'pd-breaker-words'], [
                tag('b', ['id' => "$id-main"], $mainLabel),
                $mainNote === null ? null : tag('small', [], $mainNote),
            ]),
        ]);
    }
    $rows = [];
    foreach (array_values($breakers) as $i => $b) {
        $tripped = $b['tripped'] ?? null;
        $tripped = $tripped === '' ? null : $tripped;
        $note = $tripped === null ? ($b['note'] ?? '') : str_replace('%s', $tripped, $stopped);
        $rows[] = tag('li', ['data-id' => $b['id'], 'data-note' => $b['note'] ?? null, 'data-tripped' => $tripped], [
            breaker_switch([
                'name' => "{$name}[{$b['id']}]",
                'value' => '1',
                'checked' => ($b['on'] ?? false) && $tripped === null,
                'disabled' => $disabled || ($b['disabled'] ?? false),
                'aria-labelledby' => "$id-$i",
                'aria-describedby' => $note === '' ? null : "$id-$i-note",
            ], $tripped === null ? 'ink' : 'yellow'),
            tag('span', ['class' => 'pd-breaker-words'], [
                tag('b', ['id' => "$id-$i"], $b['label']),
                tag('small', ['id' => "$id-$i-note", 'hidden' => $note === ''], $note),
            ]),
            tag('span', ['class' => 'pd-breaker-lamp', 'aria-hidden' => 'true'], ''),
        ]);
    }
    return tag('div', with_class('pd-breakers pd-housing pd-plate', $attrs) + ['role' => 'group', 'aria-label' => $label, 'data-disabled' => $disabled, 'data-stopped' => $stopped], [$top, tag('ul', [], $rows)]);
}
