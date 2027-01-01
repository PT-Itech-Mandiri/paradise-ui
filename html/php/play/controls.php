<?php
declare(strict_types=1);

namespace pd;

/** An input, which has no end tag. @param array<int|string, mixed> $attrs */
function box_input(array $attrs): Html
{
    return html('<input' . attrs($attrs) . '>');
}

/** The tick that is drawn from left to right. */
function ctl_tick(): Html
{
    return html('<span class="pd-ctl-tick" aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M4.5 12.8l4.9 4.9L19.8 6.6"></path></svg></span></span>');
}

/** The cap of a push button, its side and its shadow. $inside stands on the cap, $under between the paint and that. */
function push_parts(mixed $inside, mixed $under = null): array
{
    return [
        tag('span', ['class' => 'pd-ctl-ground pd-ground', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-ctl-wall', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-ctl-cap'], [
            $under,
            tag('span', ['class' => 'pd-ctl-rim', 'aria-hidden' => 'true'], ''),
            tag('span', ['class' => 'pd-ctl-shade', 'aria-hidden' => 'true'], ''),
            $inside,
        ]),
    ];
}

/**
 * One of two to five short choices, all in sight. They are radios, so the choice is sent with a form.
 *
 * @param array<int|string, string|array{label: string, icon?: string, iconOnly?: bool, disabled?: bool}> $options value => label
 */
function segmented_control(string $name, string $label, array $options, string|int|null $value = null, string $size = 'default', bool $disabled = false, mixed ...$attrs): Html
{
    $segments = [];
    foreach ($options as $v => $o) {
        $o = is_array($o) ? $o : ['label' => $o];
        $only = isset($o['icon']) && ($o['iconOnly'] ?? false);
        $segments[] = tag('label', ['class' => 'pd-segment', 'data-icon-only' => $only], [
            box_input(['type' => 'radio', 'name' => $name, 'value' => (string) $v, 'checked' => (string) $v === (string) $value, 'disabled' => $disabled || ($o['disabled'] ?? false), 'aria-label' => $only ? $o['label'] : null]),
            isset($o['icon']) ? icon($o['icon']) : null,
            $only ? null : tag('span', [], $o['label']),
        ]);
    }
    return tag('div', with_class('pd-segmented', $attrs) + ['role' => 'radiogroup', 'aria-label' => $label, 'data-size' => $size === 'default' ? null : $size], $segments);
}

/**
 * Tabs in a tray with one painted cap. A tab with 'controls' shows and hides the element with that id.
 *
 * @param array<int|string, string|array{label: string, badge?: string|int, icon?: string, controls?: string}> $options value => label
 */
function spring_tabs(string $label, array $options, string|int|null $value = null, string $tone = 'navy', mixed ...$attrs): Html
{
    $value = (string) ($value ?? array_key_first($options));
    $tabs = [];
    foreach ($options as $v => $o) {
        $o = is_array($o) ? $o : ['label' => $o];
        $now = (string) $v === $value;
        $tabs[] = tag('button', ['class' => 'pd-spring-tab pd-ring', 'type' => 'button', 'role' => 'tab', 'value' => (string) $v, 'aria-selected' => $now ? 'true' : 'false', 'tabindex' => $now ? '0' : '-1', 'aria-controls' => $o['controls'] ?? null], [
            isset($o['icon']) ? icon($o['icon']) : null,
            tag('span', [], $o['label']),
            isset($o['badge']) ? tag('span', ['class' => 'pd-spring-badge'], (string) $o['badge']) : null,
        ]);
    }
    return tag('div', with_class('pd-spring-tabs pd-housing pd-tray pd-hand pd-paint', $attrs) + ['data-tone' => $tone, 'role' => 'tablist', 'aria-label' => $label], $tabs);
}

/**
 * Where someone is in a task with a fixed order. $current counts from 0; as many as there are steps means all are done.
 * $back lets people go back to a step that is done.
 *
 * @param list<string|array{label: string, note?: string}> $steps
 */
function stepper(array $steps, int $current = 0, bool $back = false, string $done = 'done', mixed ...$attrs): Html
{
    $items = [];
    foreach (array_values($steps) as $i => $s) {
        $s = is_array($s) ? $s : ['label' => $s];
        $state = $i < $current ? 'done' : ($i === $current ? 'now' : 'next');
        $button = $back && $state === 'done';
        $face = tag($button ? 'button' : 'span', ['class' => 'pd-step-face', 'type' => $button ? 'button' : null], [
            tag('span', ['class' => 'pd-step-mark'], [tag('b', [], (string) ($i + 1)), icon('check')]),
            tag('span', ['class' => 'pd-step-words'], [
                tag('b', [], [$s['label'], tag('span', ['class' => 'pd-sr-only pd-step-said', 'hidden' => $state !== 'done'], " ($done)")]),
                isset($s['note']) ? tag('small', [], $s['note']) : null,
            ]),
        ]);
        $items[] = tag('li', ['data-state' => $state, 'aria-current' => $state === 'now' ? 'step' : null], [
            $face,
            $i < count($steps) - 1 ? tag('span', ['class' => 'pd-step-line', 'aria-hidden' => 'true'], tag('span', [], '')) : null,
        ]);
    }
    return tag('ol', with_class('pd-stepper', $attrs) + ['data-current' => (string) $current, 'data-back' => $back], $items);
}

/** A counter like the one on a water meter. It is a number field, so it is sent with a form. */
function roll_stepper(string $name, string $label, int $value = 1, int $min = 0, int $max = 999, string $tone = 'navy', string $less = 'Less', string $more = 'More', mixed ...$attrs): Html
{
    $key = static fn(int $by, string $words, string $icon): Html => tag('button', ['class' => 'pd-roll-key pd-ctl-push pd-paint pd-hand pd-ring pd-finger', 'type' => 'button', 'data-tone' => $tone, 'data-by' => (string) $by, 'tabindex' => '-1', 'aria-label' => "$words $label"], push_parts(icon($icon)));
    return tag('div', ['class' => 'pd-roll pd-housing'], [
        $key(-1, $less, 'minus'),
        tag('span', ['class' => 'pd-roll-plate pd-plate'], [
            box_input($attrs + ['class' => 'pd-roll-input', 'type' => 'number', 'inputmode' => 'numeric', 'name' => $name, 'value' => (string) $value, 'min' => (string) $min, 'max' => (string) $max, 'aria-label' => $label]),
            tag('span', ['class' => 'pd-roll-window', 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-roll-shade'], '')),
        ]),
        $key(1, $more, 'plus'),
    ]);
}

/**
 * Drums in a housing, for a time, a date or a size. Each is a <select>, so it is sent with a form.
 *
 * @param array<string, array{label: string, options: array<int|string, string>, wide?: bool}> $columns name => column
 * @param array<string, string|int> $value name => value
 */
function drum_picker(string $label, array $columns, array $value = [], bool $disabled = false, mixed ...$attrs): Html
{
    $drums = [];
    foreach ($columns as $name => $c) {
        $options = [];
        foreach ($c['options'] as $v => $text) {
            $options[] = tag('option', ['value' => (string) $v, 'selected' => (string) $v === (string) ($value[$name] ?? '')], $text);
        }
        $drums[] = tag('div', ['class' => 'pd-drum-col'], [
            tag('span', ['class' => 'pd-drum-label', 'aria-hidden' => 'true'], $c['label']),
            tag('div', ['class' => 'pd-drum pd-ring pd-hand', 'data-wide' => $c['wide'] ?? false], tag('select', ['name' => (string) $name, 'aria-label' => $c['label'], 'disabled' => $disabled], $options)),
        ]);
    }
    $marks = tag('span', ['class' => 'pd-drum-marks', 'aria-hidden' => 'true'], [tag('span', [], ''), tag('span', [], '')]);
    return tag('div', with_class('pd-drums pd-housing pd-plate', $attrs) + ['role' => 'group', 'aria-label' => $label], [$drums, $marks]);
}

/** A slider with a loose cap and the number in a sign. $format says how it reads, with {} for the number. */
function bubble_slider(string $name, string $label, int|float $value = 40, int|float $min = 0, int|float $max = 100, int|float $step = 1, string $tone = 'red', string $format = '{}', mixed ...$attrs): Html
{
    $input = box_input($attrs + ['type' => 'range', 'name' => $name, 'value' => (string) $value, 'min' => (string) $min, 'max' => (string) $max, 'step' => (string) $step, 'aria-label' => $label, 'aria-valuetext' => str_replace('{}', (string) $value, $format), 'data-paint' => $tone]);
    return tag('div', ['class' => 'pd-bubble pd-housing', 'data-format' => $format], $input);
}

/**
 * A combination lock for a short code. The page says whether it is right, on the event pd:check: ask the server there, never
 * compare the code in the browser.
 */
function code_lock(string $name, string $label, int $length = 4, string $tone = 'navy', string $wrong = 'That is not the code', string $right = 'Open', ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name);
    $input = box_input($attrs + ['id' => $id, 'name' => $name, 'inputmode' => 'numeric', 'pattern' => '[0-9]*', 'autocomplete' => 'one-time-code', 'maxlength' => (string) $length, 'aria-label' => $label, 'aria-describedby' => "$id-status"]);
    return tag('div', ['class' => 'pd-lock pd-housing', 'style' => "--pd-n: $length", 'data-state' => 'shut', 'data-right' => $right, 'data-wrong' => $wrong], [
        tag('span', ['class' => 'pd-lock-top', 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-lock-shackle'], '')),
        tag('div', ['class' => 'pd-lock-body pd-paint', 'data-tone' => $tone], [
            tag('div', ['class' => 'pd-lock-window'], $input),
            tag('span', ['class' => 'pd-lock-words', 'aria-hidden' => 'true'], $label),
        ]),
        tag('span', ['class' => 'pd-sr-only', 'id' => "$id-status", 'role' => 'status'], ''),
    ]);
}

/**
 * A number on wheels. $format is what Intl.NumberFormat takes. Without the script it reads $text, or the number written the
 * English way.
 *
 * @param array<string, mixed> $format
 */
function count_up(int|float $value, int|float $from = 0, string $locale = 'en', array $format = [], float $seconds = 1.4, ?string $text = null, mixed ...$attrs): Html
{
    if ($text === null) {
        $percent = ($format['style'] ?? '') === 'percent';
        $shown = $percent ? $value * 100 : $value;
        $small = (int) ($format['minimumFractionDigits'] ?? ($percent || is_int($value) ? 0 : strlen(rtrim(substr(strrchr(sprintf('%.3F', $value), '.') ?: '', 1), '0'))));
        $text = number_format($shown, $small) . ($percent ? '%' : '');
    }
    return tag('span', with_class('pd-count', $attrs) + ['data-value' => (string) $value, 'data-from' => (string) $from, 'data-locale' => $locale, 'data-format' => $format ? json_encode($format, JSON_INVALID_UTF8_SUBSTITUTE) : null, 'data-seconds' => (string) $seconds], [
        tag('span', ['class' => 'pd-sr-only'], $text),
        tag('span', ['class' => 'pd-count-face', 'aria-hidden' => 'true'], $text),
    ]);
}

/**
 * A download button that stays down while it works. The work is done on the event pd:download; with $href it is a link the
 * browser downloads.
 */
function download_morph_button(string $text = 'Download', string $done = 'Saved', string $tone = 'navy', int $duration = 1600, int $reset = 1800, ?string $href = null, mixed ...$attrs): Html
{
    $well = tag('span', ['class' => 'pd-download-well pd-slot', 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-download-bar'], ''));
    $faces = tag('span', ['class' => 'pd-download-faces'], [
        tag('span', ['class' => 'pd-download-ask'], [icon('download'), tag('span', [], $text)]),
        tag('span', ['class' => 'pd-download-running', 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-download-number'], '0%')),
        tag('span', ['class' => 'pd-download-done'], [ctl_tick(), tag('span', [], $done)]),
    ]);
    $attrs = with_class('pd-download pd-ctl-push pd-paint pd-hand pd-ring pd-finger', $attrs) + ['data-tone' => $tone, 'data-state' => 'idle', 'data-duration' => (string) $duration, 'data-reset' => (string) $reset];
    $inside = [...push_parts($faces, $well), tag('span', ['class' => 'pd-sr-only', 'role' => 'status'], '')];
    return $href === null ? tag('button', $attrs + ['type' => 'button'], $inside) : tag('a', $attrs + ['href' => $href, 'download' => true], $inside);
}

/** A push-push pill. It is a checkbox, so a row of them is sent with a form. */
function magnetic_pill(string $name, string $label, string|int $value = '1', string $tone = 'navy', bool $checked = false, string $size = 'md', mixed ...$attrs): Html
{
    return tag('label', ['class' => 'pd-pill pd-paint pd-hand pd-finger', 'data-paint' => $tone, 'data-size' => $size === 'md' ? null : $size], [
        box_input($attrs + ['type' => 'checkbox', 'name' => $name, 'value' => $value, 'checked' => $checked]),
        tag('span', ['class' => 'pd-pill-wall', 'aria-hidden' => 'true'], ''),
        tag('span', ['class' => 'pd-pill-cap'], [tag('span', ['class' => 'pd-pill-socket', 'aria-hidden' => 'true'], ctl_tick()), tag('span', [], $label)]),
    ]);
}
