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
