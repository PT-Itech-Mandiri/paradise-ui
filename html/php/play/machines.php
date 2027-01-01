<?php
declare(strict_types=1);

namespace pd;

/** A number as a drawing takes it: two places and no more. */
function machine_num(float $n): string
{
    $text = rtrim(rtrim(number_format($n, 2, '.', ''), '0'), '.');
    return $text === '-0' ? '0' : $text;
}

/** A point round the middle, 0 degrees at the top. @return array{string, string} */
function machine_at(float $degrees, float $radius): array
{
    $a = deg2rad($degrees - 90);
    return [machine_num(cos($a) * $radius), machine_num(sin($a) * $radius)];
}

/** An input has no end tag. @param array<int|string, mixed> $attrs */
function machine_input(array $attrs): Html
{
    return new Html('<input' . attrs($attrs) . '>');
}

/** A quarter-turn valve in a pipe. It is a checkbox, so it is sent with a form. @param array{string, string} $hint shut, open */
function ball_valve(string $name, string $label, array $hint = ['Shut', 'Open'], bool $checked = false, string $tone = 'yellow', string|int $value = '1', ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name);
    $s = tag(...);
    $rect = static fn(array $a): Html => tag('rect', $a);
    $input = machine_input($attrs + ['type' => 'checkbox', 'role' => 'switch', 'id' => $id, 'name' => $name, 'value' => $value, 'checked' => $checked, 'aria-labelledby' => "$id-l"]);
    $waves = [];
    foreach ([-1, 0, 1, 2] as $i) {
        $waves[] = $s('path', ['d' => 'M' . (76 + $i * 24) . ' -10h9l7 10l-7 10h-9l7 -10z']);
    }
    $flanges = [];
    foreach ([-74, 50] as $x) {
        $flanges[] = $s('g', [], [
            $rect(['x' => $x - 4, 'y' => -26, 'width' => 18, 'height' => 7, 'rx' => 1.5, 'fill' => '#4b4f57']),
            $rect(['x' => $x - 4, 'y' => 19, 'width' => 18, 'height' => 7, 'rx' => 1.5, 'fill' => '#4b4f57']),
            $rect(['x' => $x, 'y' => -31, 'width' => 10, 'height' => 62, 'rx' => 2, 'class' => 'pd-valve-flange']),
            $rect(['x' => $x, 'y' => 8, 'width' => 10, 'height' => 23, 'rx' => 2, 'fill' => '#000', 'opacity' => '0.2']),
        ]);
    }
    $ribs = [];
    foreach ([58, 67, 76, 85] as $x) {
        $ribs[] = $rect(['x' => $x, 'y' => -7, 'width' => 2.6, 'height' => 10, 'rx' => 1.3, 'class' => 'pd-valve-wall']);
    }
    $picture = $s('svg', ['viewBox' => '-104 -84 256 160', 'aria-hidden' => 'true'], [
        $s('ellipse', ['cx' => 24, 'cy' => 35, 'rx' => 118, 'ry' => 6, 'fill' => '#000', 'opacity' => '0.14']),
        $rect(['x' => -100, 'y' => -19, 'width' => 248, 'height' => 38, 'class' => 'pd-valve-pipe']),
        $rect(['x' => -100, 'y' => 5, 'width' => 248, 'height' => 14, 'fill' => '#000', 'opacity' => '0.2']),
        $rect(['x' => 74, 'y' => -12, 'width' => 52, 'height' => 24, 'rx' => 5, 'fill' => '#25282d']),
        $s('clipPath', ['id' => "$id-c"], $rect(['x' => 76, 'y' => -10, 'width' => 48, 'height' => 20, 'rx' => 3.5])),
        $s('g', ['clip-path' => "url(#$id-c)"], $s('g', ['class' => 'pd-valve-flow'], [
            $rect(['x' => 76, 'y' => -10, 'width' => 48, 'height' => 20, 'fill' => '#2f8f8a']),
            $s('g', ['class' => 'pd-valve-waves', 'fill' => '#1f6a67'], $waves),
        ])),
        $flanges,
        $rect(['x' => -64, 'y' => -27, 'width' => 114, 'height' => 54, 'rx' => 9, 'class' => 'pd-valve-body']),
        $rect(['x' => -64, 'y' => 9, 'width' => 114, 'height' => 18, 'rx' => 9, 'fill' => '#000', 'opacity' => '0.18']),
        $s('circle', ['cx' => -7, 'r' => 31, 'class' => 'pd-valve-ball']),
        $s('circle', ['cx' => -7, 'r' => 24, 'class' => 'pd-valve-seat']),
        $s('g', ['transform' => 'translate(-7 0)'], [
            $s('g', ['class' => 'pd-valve-shadow', 'opacity' => '0.24'], $s('path', ['d' => 'M-15 -11h40l12 2h58a9 9 0 0 1 0 18h-58l-12 2h-40a11 11 0 0 1 0 -22z', 'fill' => '#000'])),
            $s('g', ['class' => 'pd-valve-lever'], [
                $s('path', ['d' => 'M-15 -11h40l12 2h12v18h-12l-12 2h-40a11 11 0 0 1 0 -22z', 'fill' => '#5b6068']),
                $s('path', ['d' => 'M-15 -11h40l12 2h12v14h-12l-12 2h-40a11 11 0 0 1 -11 -9a11 11 0 0 1 11 -9z', 'class' => 'pd-valve-top']),
                $rect(['x' => 42, 'y' => -10.5, 'width' => 60, 'height' => 21, 'rx' => 8, 'class' => 'pd-valve-wall']),
                $rect(['x' => 42, 'y' => -10.5, 'width' => 60, 'height' => 17, 'rx' => 8, 'class' => 'pd-valve-cap']),
                $ribs,
            ]),
            $s('path', ['d' => 'M-9.5 0L-4.75 -8.2h9.5L9.5 0L4.75 8.2h-9.5z', 'fill' => '#4b4f57']),
            $s('circle', ['r' => 4, 'fill' => '#6b7179']),
        ]),
    ]);
    return tag('div', ['class' => 'pd-valve pd-housing'], [
        tag('span', ['class' => 'pd-valve-key pd-paint pd-hand', 'data-tone' => $tone], [$input, $picture]),
        tag('label', ['class' => 'pd-valve-name', 'id' => "$id-l", 'for' => $id], $label),
        tag('span', ['class' => 'pd-valve-hint', 'aria-hidden' => 'true'], [tag('span', [], $hint[0]), tag('span', [], $hint[1])]),
    ]);
}

/** The order a fitter tightens them: the next is the one furthest from all that are tight. @return list<int> */
function crosswise(int $n): array
{
    $apart = static fn(int $a, int $b): int => min(abs($a - $b), $n - abs($a - $b));
    $all = [0];
    while (count($all) < $n) {
        $best = null;
        $most = -1;
        for ($i = 0; $i < $n; $i++) {
            if (in_array($i, $all, true)) {
                continue;
            }
            $worth = min(array_map(static fn(int $t) => $apart($i, $t), $all)) * $n + $apart($i, $all[count($all) - 1]);
            if ($worth > $most) {
                [$best, $most] = [$i, $worth];
            }
        }
        $all[] = (int) $best;
    }
    return $all;
}

/** Progress in whole steps, as the bolts of a flange, 3 to 16. Set aria-valuenow to move it. */
function bolt_ring(string $label, int $value, int $max = 8, string $tone = 'teal', string $done = 'Done', mixed ...$attrs): Html
{
    $s = tag(...);
    $max = max(3, min(16, $max));
    $hex = 'M10 0L5 8.66h-10L-10 0L-5 -8.66h10z';
    $size = $max > 12 ? '0.86' : '1';
    $bolts = [];
    foreach (crosswise($max) as $step => $place) {
        [$x, $y] = machine_at($place / $max * 360, 73);
        $bolts[] = $s('g', ['transform' => "translate($x $y) scale($size)"], [
            $s('circle', ['r' => 13, 'class' => 'pd-bolt-seat']),
            $s('g', ['class' => 'pd-bolt', 'data-tight' => $step < $value], [
                $s('g', ['class' => 'pd-bolt-shadow', 'opacity' => '0.24'], $s('path', ['d' => $hex, 'fill' => '#000'])),
                $s('g', ['class' => 'pd-bolt-head'], [
                    $s('path', ['d' => $hex, 'fill' => '#4b4f57']),
                    $s('circle', ['r' => 7.4, 'fill' => '#646973']),
                    $s('path', ['class' => 'pd-bolt-mark', 'd' => 'M-9 -1.7h18v3.4h-18z']),
                ]),
            ]),
        ]);
    }
    $all = $value >= $max;
    return tag('div', with_class('pd-bolts pd-housing pd-paint', $attrs) + [
        'role' => 'progressbar', 'aria-label' => $label, 'aria-valuemin' => 0, 'aria-valuemax' => $max, 'aria-valuenow' => $value,
        'aria-valuetext' => "$value of $max", 'data-tone' => $tone, 'data-done' => $done,
    ], [
        $s('svg', ['viewBox' => '-100 -100 200 200', 'aria-hidden' => 'true'], [
            $s('circle', ['cy' => 7, 'r' => 92, 'fill' => '#000', 'opacity' => '0.16']),
            $s('circle', ['cy' => 4, 'r' => 94, 'class' => 'pd-bolts-edge']),
            $s('circle', ['r' => 94, 'class' => 'pd-bolts-flange']),
            $s('circle', ['r' => 52, 'class' => 'pd-bolts-face']),
            $s('circle', ['r' => 46, 'class' => 'pd-bolts-bore']),
            $s('path', ['d' => 'M-46 0a46 46 0 0 1 92 0a46 41.5 0 0 0 -92 0z', 'class' => 'pd-bolts-lip']),
            $bolts,
        ]),
        tag('span', ['class' => 'pd-bolts-words', 'aria-hidden' => 'true'], [
            tag('span', [], [tag('b', ['class' => 'pd-bolts-now'], $value), tag('small', [], "/$max")]),
            tag('small', ['class' => 'pd-bolts-note'], $all ? $done : $label),
        ]),
    ]);
}

/** A panel in a frame of welded pipe. The script draws the pipe from the size it has. $perch sits on top of it. */
function pipe_frame(mixed $body, ?string $title = null, string $tone = 'steel', string $sign = 'navy', mixed $perch = null, ?string $id = null, mixed ...$attrs): Html
{
    $id ??= 'pipe-' . id_of($title ?? 'frame');
    $screw = tag('svg', ['viewBox' => '-6 -6 12 12', 'aria-hidden' => 'true'], [
        tag('circle', ['r' => 5.6, 'cy' => 0.6, 'fill' => '#2c1e52', 'opacity' => '0.35']),
        tag('circle', ['r' => 5, 'fill' => '#aeb2ba']),
        tag('path', ['d' => 'M-2.6 2.6L2.6 -2.6', 'stroke' => '#77748c', 'stroke-width' => 1.8, 'stroke-linecap' => 'round']),
    ]);
    return tag('section', with_class('pd-pipe-frame', $attrs) + ['data-pipe' => $tone, 'data-sign' => $sign, 'aria-labelledby' => $title === null ? null : $id], [
        $perch === null ? null : tag('div', ['class' => 'pd-pipe-perch', 'aria-hidden' => 'true'], $perch),
        tag('div', ['class' => 'pd-pipe-plate', 'aria-hidden' => 'true'], ''),
        $title === null ? null : tag('div', ['class' => 'pd-pipe-sign'], tag('h2', ['id' => $id], [$screw, tag('span', [], $title), $screw])),
        tag('div', ['class' => 'pd-pipe-body'], $body),
    ]);
}

/** A pipe with a sight glass that fills. null: nobody knows how long. Set aria-valuenow on the bar to move it. */
function pipe_progress(string $label, int|float|null $value, int|float $max = 100, string $tone = 'teal', bool $show = true, string $unit = '%', string $flowing = 'Flowing', mixed ...$attrs): Html
{
    $ratio = $value === null || !$max ? 0 : max(0, min(1, $value / $max));
    $text = $value === null ? $flowing : ($unit === '%' ? round($ratio * 100) . '%' : "$value $unit");
    $cap = tag('span', ['class' => 'pd-pipe-cap', 'aria-hidden' => 'true'], [tag('span', [], ''), tag('span', [], '')]);
    $ticks = [];
    for ($i = 0; $i < 4; $i++) {
        $ticks[] = tag('span', [], '');
    }
    return tag('div', with_class('pd-pipe-progress', $attrs) + ['data-tone' => $tone, 'data-unit' => $unit === '%' ? null : $unit], [
        tag('div', ['class' => 'pd-pipe-head'], [
            tag('span', [], $label),
            $show ? tag('span', ['class' => 'pd-pipe-readout', 'aria-hidden' => 'true'], $text) : null,
        ]),
        tag('div', [
            'class' => 'pd-pipe-bar', 'role' => 'progressbar', 'aria-label' => $label, 'aria-valuemin' => 0, 'aria-valuemax' => $max,
            'aria-valuenow' => $value === null ? null : round(max(0, min($max, $value))), 'aria-valuetext' => $text,
        ], [
            tag('span', ['class' => 'pd-pipe-cast', 'aria-hidden' => 'true'], ''),
            $cap,
            tag('div', ['class' => 'pd-pipe-barrel', 'aria-hidden' => 'true'], tag('div', ['class' => 'pd-pipe-glass'], [
                tag('span', ['class' => 'pd-pipe-fill', 'style' => '--pd-value: ' . round($ratio, 4)], ''),
                tag('span', ['class' => 'pd-pipe-ticks'], $ticks),
            ])),
            $cap,
        ]),
    ]);
}

/** The range input that lies over a gauge, a dial or a knob. @param array<int|string, mixed> $attrs */
function machine_range(string $label, int|float $value, int|float $min, int|float $max, int|float $step, ?string $name, bool $disabled, string $text, array $attrs): Html
{
    return machine_input($attrs + ['type' => 'range', 'name' => $name, 'min' => $min, 'max' => $max, 'step' => $step, 'value' => $value, 'disabled' => $disabled, 'aria-label' => $label, 'aria-valuetext' => $text]);
}

/** A gauge with a needle. With $interactive false it only shows: a meter. With a $name it is sent with a form. */
function pressure_gauge(string $label, int|float $value = 6.5, int|float $min = 0, int|float $max = 12, int|float $step = 0.5, string $unit = 'bar', ?string $name = null, bool $interactive = true, bool $disabled = false, mixed ...$attrs): Html
{
    $s = tag(...);
    $value = max($min, min($max, $value));
    $ratio = ($value - $min) / (($max - $min) ?: 1);
    $status = $ratio >= 0.85 ? 'High' : ($ratio >= 0.6 ? 'Watch' : 'Safe');
    $arc = static function (float $from, float $to): string {
        [$x1, $y1] = machine_at($from, 65);
        [$x2, $y2] = machine_at($to, 65);
        return "M$x1 {$y1}A65 65 0 " . ($to - $from > 180 ? 1 : 0) . " 1 $x2 $y2";
    };
    $screws = [];
    foreach ([45, 135, 225, 315] as $deg) {
        [$x, $y] = machine_at($deg, 84);
        $screws[] = $s('g', ['transform' => "translate($x $y)", 'class' => 'pd-gauge-screw'], [$s('circle', ['r' => 3.8, 'stroke-width' => 1]), $s('path', ['d' => 'M-2 2L2 -2', 'stroke-width' => 1.3])]);
    }
    $ticks = [];
    for ($i = 0; $i <= 24; $i++) {
        $deg = -135 + $i / 24 * 270;
        $major = $i % 4 === 0;
        [$x1, $y1] = machine_at($deg, $major ? 53 : 57);
        [$x2, $y2] = machine_at($deg, 62);
        [$tx, $ty] = machine_at($deg, 43);
        $ticks[] = $s('g', [], [
            $s('line', ['x1' => $x1, 'y1' => $y1, 'x2' => $x2, 'y2' => $y2, 'class' => 'pd-gauge-mark', 'stroke-width' => $major ? 2 : 1]),
            $major ? $s('text', ['x' => $tx, 'y' => machine_num((float) $ty + 3.6), 'text-anchor' => 'middle'], (string) round($min + ($max - $min) * $i / 24, 1)) : null,
        ]);
    }
    $picture = $s('svg', ['viewBox' => '-100 -100 200 200', 'aria-hidden' => 'true'], [
        $s('circle', ['cy' => 6, 'r' => 92, 'fill' => '#000', 'opacity' => '0.16']),
        $s('circle', ['cy' => 2, 'r' => 93, 'class' => 'pd-gauge-rim']),
        $s('circle', ['cy' => -1, 'r' => 92, 'class' => 'pd-gauge-case']),
        $screws,
        $s('circle', ['r' => 75.5, 'class' => 'pd-gauge-rim']),
        $s('circle', ['r' => 74, 'class' => 'pd-gauge-face']),
        $s('path', ['d' => 'M-74 0a74 74 0 0 1 148 0a74 69 0 0 0 -148 0z', 'class' => 'pd-gauge-lip']),
        $s('path', ['d' => $arc(-135, -135 + 270 * 0.59), 'fill' => 'none', 'class' => 'pd-gauge-safe', 'stroke-width' => 4]),
        $s('path', ['d' => $arc(-135 + 270 * 0.6, -135 + 270 * 0.84), 'fill' => 'none', 'stroke' => '#e0ab00', 'stroke-width' => 4]),
        $s('path', ['d' => $arc(-135 + 270 * 0.85, 135), 'fill' => 'none', 'class' => 'pd-gauge-high', 'stroke-width' => 4]),
        $ticks,
        $s('g', ['class' => 'pd-gauge-needle', 'style' => 'transform: rotate(' . machine_num(-135 + $ratio * 270) . 'deg)'], [
            $s('path', ['d' => 'M-2.4 17L-0.9 -58h1.8L2.4 17Z', 'opacity' => '0.16', 'transform' => 'translate(1.5 3)']),
            $s('path', ['d' => 'M-2.6 17L-0.9 -58h1.8L2.6 17Z']),
            $s('rect', ['x' => -4, 'y' => 9, 'width' => 8, 'height' => 11, 'rx' => 2]),
        ]),
        $s('circle', ['cy' => 1.5, 'r' => 8, 'class' => 'pd-gauge-pin-foot']),
        $s('circle', ['r' => 7.5, 'class' => 'pd-gauge-pin']),
        $s('circle', ['r' => 2, 'class' => 'pd-gauge-dot']),
    ]);
    $text = number_format((float) $value, $step < 1 ? 1 : 0, '.', '') . " $unit";
    $root = ['class' => 'pd-gauge pd-housing', 'data-unit' => $unit];
    if (!$interactive) {
        $root += $attrs + ['role' => 'meter', 'aria-label' => $label, 'aria-valuemin' => $min, 'aria-valuemax' => $max, 'aria-valuenow' => $value, 'aria-valuetext' => "$value $unit, $status", 'data-step' => $step];
    }
    return tag('div', $root, [
        $interactive ? machine_range($label, $value, $min, $max, $step, $name, $disabled, "$value $unit, $status", $attrs) : null,
        $picture,
        tag('span', ['class' => 'pd-gauge-value pd-slot', 'aria-hidden' => 'true'], $text),
    ]);
}

/** A cast handwheel on a flange, over a range input. */
function ratchet_dial(string $label, int|float $value = 3, int|float $min = 0, int|float $max = 10, int|float $step = 1, ?string $unit = null, string $tone = 'red', ?string $name = null, bool $disabled = false, ?string $id = null, mixed ...$attrs): Html
{
    $s = tag(...);
    $id ??= 'dial-' . id_of($name ?? $label);
    $notches = (int) round(($max - $min) / $step);
    $one = 270 / $notches;
    $angle = ($value - $min) / (($max - $min) ?: 1) * 270 - 135;
    $on = static function (float $k, float $d): string {
        return machine_num(cos($k / 5 * 2 * M_PI) * $d) . ' ' . machine_num(sin($k / 5 * 2 * M_PI) * $d);
    };
    // A handwheel with five finger notches.
    $rim = 'M' . $on(0, 63);
    for ($i = 0; $i < 5; $i++) {
        $rim .= 'A63 63 0 0 1 ' . $on($i + 0.36, 63) . 'Q' . $on($i + 0.44, 63 - 4.5 * 0.35) . ' ' . $on($i + 0.5, 58.5) . 'Q' . $on($i + 0.56, 63 - 4.5 * 0.35) . ' ' . $on($i + 0.64, 63) . 'A63 63 0 0 1 ' . $on($i + 1, 63);
    }
    $spokes = [];
    foreach ([0, 72, 144, 216, 288] as $deg) {
        $spokes[] = $s('rect', ['x' => -5, 'y' => -50, 'width' => 10, 'height' => 20, 'rx' => 3, 'fill' => 'white', 'transform' => "rotate($deg)"]);
    }
    $ticks = [];
    for ($i = 0; $i <= $notches; $i++) {
        $a = deg2rad(-135 + $i * $one - 90);
        $long = $notches <= 12 || $i % 5 === 0;
        $from = $long ? 68.5 : 71;
        $line = ['x1' => machine_num(cos($a) * $from), 'y1' => machine_num(sin($a) * $from - 1), 'x2' => machine_num(cos($a) * 77), 'y2' => machine_num(sin($a) * 77 - 1), 'stroke-width' => $long ? 4.4 : 3, 'stroke-linecap' => 'round'];
        $ticks[] = $s('g', ['class' => 'pd-dial-tick', 'data-on' => $min + $i * $step <= $value], [$s('line', $line), $s('line', $line)]);
    }
    $turned = 'transform: rotate(' . machine_num($angle) . 'deg)';
    $picture = $s('svg', ['viewBox' => '-100 -100 200 200', 'aria-hidden' => 'true'], [
        $s('defs', [], $s('mask', ['id' => "$id-wheel"], [
            $s('rect', ['x' => -100, 'y' => -100, 'width' => 200, 'height' => 200, 'fill' => 'black']),
            $s('path', ['d' => $rim . 'Z', 'fill' => 'white']),
            $s('circle', ['r' => 47, 'fill' => 'black']),
            $s('circle', ['r' => 35, 'fill' => 'white']),
            $spokes,
        ])),
        $s('circle', ['cy' => 5, 'r' => 92, 'fill' => '#000', 'opacity' => '0.16']),
        $s('circle', ['cy' => 2, 'r' => 92, 'class' => 'pd-dial-rim']),
        $s('circle', ['cy' => -1, 'r' => 91, 'class' => 'pd-dial-case']),
        $s('circle', ['r' => 56, 'class' => 'pd-dial-well']),
        $s('path', ['d' => 'M-56 0a56 56 0 0 1 112 0a56 52 0 0 0 -112 0z', 'fill' => '#000', 'opacity' => '0.16']),
        $ticks,
        $s('ellipse', ['cy' => 13, 'rx' => 60, 'ry' => 58, 'fill' => '#000', 'opacity' => '0.2']),
        $s('g', ['transform' => 'translate(0 7)'], $s('g', ['class' => 'pd-dial-turn', 'style' => $turned], $s('g', ['mask' => "url(#$id-wheel)"], $s('rect', ['x' => -70, 'y' => -70, 'width' => 140, 'height' => 140, 'class' => 'pd-dial-wall'])))),
        $s('g', ['transform' => 'translate(0 -3)'], [
            $s('g', ['class' => 'pd-dial-turn', 'style' => $turned], [
                $s('g', ['mask' => "url(#$id-wheel)"], [
                    $s('rect', ['x' => -70, 'y' => -70, 'width' => 140, 'height' => 140, 'class' => 'pd-dial-cap']),
                    $s('circle', ['r' => 47.5, 'fill' => 'none', 'class' => 'pd-dial-dim', 'stroke-width' => 3]),
                    $s('circle', ['r' => 62.4, 'fill' => 'none', 'class' => 'pd-dial-edge', 'stroke-width' => 1.2]),
                ]),
                $s('path', ['d' => 'M-3.2 -60.5h6.4v11a3.2 3.2 0 0 1 -6.4 0z', 'class' => 'pd-dial-pointer']),
            ]),
            $s('circle', ['cy' => 2, 'r' => 34, 'class' => 'pd-dial-foot']),
            $s('circle', ['r' => 33, 'class' => 'pd-dial-hub']),
            $s('path', ['d' => 'M-33 0a33 33 0 0 0 66 0a33 30.5 0 0 1 -66 0z', 'class' => 'pd-dial-lip']),
        ]),
    ]);
    return tag('div', ['class' => 'pd-dial pd-housing pd-paint', 'data-tone' => $tone, 'data-unit' => $unit], [
        machine_range($label, $value, $min, $max, $step, $name, $disabled, $unit === null ? (string) $value : "$value $unit", $attrs),
        $picture,
        tag('span', ['class' => 'pd-dial-words', 'aria-hidden' => 'true'], [tag('b', ['class' => 'pd-dial-value'], $value), $unit === null ? null : tag('small', [], $unit)]),
    ]);
}

/** A knob over a range input. $format says how the value reads, with {n} for the number: '{n} days'. */
function rotary_knob(string $label, int|float|null $value = null, int|float $min = 0, int|float $max = 100, int|float $step = 1, int $marks = 5, string $format = '{n}', string $tone = 'ink', ?string $name = null, bool $disabled = false, mixed ...$attrs): Html
{
    $s = tag(...);
    $value ??= $min;
    $text = str_replace('{n}', (string) $value, $format);
    $angle = ($value - $min) / (($max - $min) ?: 1) * 280 - 140;
    // Eighteen flutes round the edge.
    $flute = 360 / 18;
    $grip = 'M' . implode(' ', machine_at(0, 53));
    for ($i = 0; $i < 18; $i++) {
        $grip .= 'A53 53 0 0 1 ' . implode(' ', machine_at($i * $flute + $flute * 0.62, 53)) . 'Q' . implode(' ', machine_at($i * $flute + $flute * 0.81, 48.4)) . ' ' . implode(' ', machine_at(($i + 1) * $flute, 53));
    }
    $grip .= 'Z';
    $count = max(1, ($marks - 1) * 5);
    $ticks = [];
    $numbers = [];
    for ($i = 0; $i <= $count; $i++) {
        $deg = $i / $count * 280 - 140;
        $big = $i % 5 === 0;
        $v = $min + ($max - $min) * $i / $count;
        [$x1, $y1] = machine_at($deg, $big ? 65 : 68);
        [$x2, $y2] = machine_at($deg, 74);
        [$tx, $ty] = machine_at($deg, 87);
        $ticks[] = $s('line', ['class' => 'pd-knob-tick', 'x1' => $x1, 'y1' => $y1, 'x2' => $x2, 'y2' => $y2, 'stroke-linecap' => 'round', 'stroke-width' => $big ? 3 : 2, 'data-on' => $v <= $value + 1e-6]);
        if ($big) {
            $numbers[] = $s('text', ['x' => $tx, 'y' => machine_num((float) $ty + 4), 'text-anchor' => 'middle'], (string) round($v, 2));
        }
    }
    $turned = 'transform: rotate(' . machine_num($angle) . 'deg)';
    $picture = $s('svg', ['viewBox' => '-100 -100 200 200', 'aria-hidden' => 'true'], [
        $ticks,
        $numbers,
        $s('circle', ['cy' => 2, 'r' => 59, 'class' => 'pd-knob-well']),
        $s('ellipse', ['cy' => 13, 'rx' => 52, 'ry' => 51, 'fill' => '#000', 'opacity' => '0.22']),
        $s('g', ['transform' => 'translate(0 7)'], $s('g', ['class' => 'pd-knob-turn', 'style' => $turned], $s('path', ['d' => $grip, 'class' => 'pd-knob-foot']))),
        $s('g', ['transform' => 'translate(0 -2)'], [
            $s('g', ['class' => 'pd-knob-turn', 'style' => $turned], [
                $s('path', ['d' => $grip, 'class' => 'pd-knob-wall']),
                $s('circle', ['r' => 42, 'class' => 'pd-knob-cap']),
                $s('rect', ['x' => -2.4, 'y' => -51, 'width' => 4.8, 'height' => 24, 'rx' => 2.4, 'class' => 'pd-knob-pointer']),
            ]),
            $s('path', ['d' => 'M-42 0a42 42 0 0 1 84 0a42 38.5 0 0 0 -84 0z', 'fill' => '#000', 'opacity' => '0.16']),
            $s('circle', ['r' => 42, 'fill' => 'none', 'class' => 'pd-knob-edge', 'stroke-width' => 1.2, 'opacity' => '0.7']),
        ]),
    ]);
    return tag('div', ['class' => 'pd-knob pd-housing', 'data-format' => $format], [
        tag('div', ['class' => 'pd-knob-face pd-paint', 'data-tone' => $tone], [machine_range($label, $value, $min, $max, $step, $name, $disabled, $text, $attrs), $picture]),
        tag('span', ['class' => 'pd-knob-value', 'aria-hidden' => 'true'], $text),
        tag('span', ['class' => 'pd-knob-label', 'aria-hidden' => 'true'], $label),
    ]);
}

/**
 * From and to, as two range inputs in one slot. A name is sent as name[] twice.
 *
 * @param array{int|float, int|float}|null $value
 * @param list<int|float> $counts one number for each step, from least to most
 * @param array{string, string} $names
 */
function range_faders(string $label, ?array $value = null, int|float $min = 0, int|float $max = 100, int|float $step = 1, array $counts = [], string $format = '{n}', array $names = ['From', 'To'], string $tone = 'navy', ?string $name = null, bool $disabled = false, ?string $id = null, mixed ...$attrs): Html
{
    $id ??= 'faders-' . id_of($name ?? $label);
    $value ??= [$min, $max];
    $share = static fn(int|float $n): float => ($n - $min) / (($max - $min) ?: 1);
    $read = static function (int|float $n) use ($format): string {
        return str_replace('{n}', rtrim(rtrim(number_format((float) $n, 6), '0'), '.'), $format);
    };
    $most = max([1, ...$counts]);
    $bars = [];
    foreach (array_values($counts) as $i => $n) {
        $v = $min + $i * $step;
        $bars[] = tag('span', ['style' => '--pd-h: ' . machine_num(max(4, $n / $most * 100)) . '%', 'data-in' => $v >= $value[0] && $v <= $value[1]], '');
    }
    $steps = (int) round(($max - $min) / $step);
    $marks = [];
    for ($i = 0; $steps <= 24 && $i <= $steps; $i++) {
        $marks[] = tag('span', [], '');
    }
    $inputs = [];
    $caps = [];
    foreach ([0, 1] as $i) {
        $inputs[] = machine_input($attrs + [
            'type' => 'range', 'name' => $name === null ? null : (str_ends_with($name, '[]') ? $name : $name . '[]'),
            'min' => $min, 'max' => $max, 'step' => $step, 'value' => $value[$i], 'disabled' => $disabled,
            'aria-label' => "$label, " . mb_strtolower($names[$i]), 'aria-valuetext' => $read($value[$i]),
        ]);
        $caps[] = tag('span', ['class' => 'pd-faders-run', 'data-end' => $i, 'aria-hidden' => 'true', 'style' => '--pd-at: ' . round($share($value[$i]), 4)], tag('span', ['class' => 'pd-cap pd-paint', 'data-tone' => $tone], [tag('i', [], ''), tag('i', [], ''), tag('i', [], '')]));
    }
    return tag('div', ['class' => 'pd-faders pd-housing', 'data-format' => $format], [
        tag('div', ['class' => 'pd-faders-head'], [
            tag('span', ['id' => "$id-l"], $label),
            tag('span', ['class' => 'pd-faders-out', 'aria-hidden' => 'true'], $read($value[0]) . ' to ' . $read($value[1])),
        ]),
        tag('div', ['class' => 'pd-faders-plate pd-plate', 'role' => 'group', 'aria-labelledby' => "$id-l"], [
            $bars ? tag('span', ['class' => 'pd-faders-counts', 'aria-hidden' => 'true'], $bars) : null,
            tag('div', ['class' => 'pd-faders-control'], [
                tag('span', ['class' => 'pd-faders-slot pd-slot', 'aria-hidden' => 'true'], ''),
                tag('span', ['class' => 'pd-faders-rail', 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-faders-band', 'data-tone' => $tone, 'style' => '--pd-lo: ' . round($share($value[0]), 4) . '; --pd-hi: ' . round($share($value[1]), 4)], '')),
                $inputs,
                $caps,
            ]),
            $marks ? tag('span', ['class' => 'pd-faders-ticks', 'aria-hidden' => 'true'], $marks) : null,
        ]),
    ]);
}

/**
 * A lever in a gate, over a group of radios. The first of the options is the lowest.
 *
 * @param array<int|string, string> $options value => label
 */
function throttle_lever(string $name, string $label, array $options, string|int|null $value = null, string $tone = 'red', bool $disabled = false, ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name);
    $keys = array_map('strval', array_keys($options));
    $at = max(0, (int) array_search((string) $value, $keys, true));
    $last = count($keys) - 1;
    $steps = [];
    foreach (array_values($options) as $i => $text) {
        $y = $last ? (1 - $i / $last * 2) * 66 : 0;
        $steps[] = tag('label', ['class' => 'pd-throttle-step', 'style' => '--pd-y: ' . machine_num($y) . 'px'], [
            machine_input($attrs + ['type' => 'radio', 'name' => $name, 'value' => $keys[$i], 'checked' => $i === $at]),
            tag('i', ['aria-hidden' => 'true'], ''),
            tag('span', [], $text),
        ]);
    }
    $ribs = [tag('i', [], ''), tag('i', [], ''), tag('i', [], '')];
    return tag('fieldset', ['class' => 'pd-throttle pd-housing', 'id' => $id, 'disabled' => $disabled, 'role' => 'radiogroup', 'aria-label' => $label], [
        tag('span', ['class' => 'pd-throttle-name', 'aria-hidden' => 'true'], $label),
        tag('div', ['class' => 'pd-throttle-plate pd-plate pd-hand', 'style' => '--pd-share: ' . machine_num($last ? $at / $last : 0)], [
            tag('span', ['class' => 'pd-throttle-gate pd-slot', 'aria-hidden' => 'true'], ''),
            $steps,
            tag('span', ['class' => 'pd-throttle-pivot', 'aria-hidden' => 'true'], [
                tag('span', ['class' => 'pd-throttle-arm'], ''),
                tag('span', ['class' => 'pd-throttle-shadow pd-ground'], ''),
                tag('span', ['class' => 'pd-throttle-grip pd-paint', 'data-tone' => $tone], [tag('span', [], ''), tag('span', [], $ribs)]),
            ]),
        ]),
    ]);
}

/**
 * A cord to pull. It sends pd:pull; call detail.wait(promise) to keep the wheel turning. With type: 'submit' a pull sends the
 * form, with the name and value you give it. Set aria-busy="true" on the button to turn the wheel yourself.
 *
 * @param 'beside'|'under' $words
 */
function pull_cord(string $label, ?string $note = null, string $tone = 'red', string $words = 'beside', bool $disabled = false, string $type = 'button', mixed ...$attrs): Html
{
    $s = tag(...);
    $holes = [];
    foreach ([0, 120, 240] as $deg) {
        $holes[] = $s('circle', ['r' => 4.2, 'cx' => machine_num(cos(deg2rad($deg)) * 8), 'cy' => machine_num(sin(deg2rad($deg)) * 8), 'class' => 'pd-cord-hole']);
    }
    $head = tag('span', ['class' => 'pd-cord-head pd-plate', 'aria-hidden' => 'true'], $s('svg', ['viewBox' => '-20 -20 40 40'], [
        $s('circle', ['r' => 18, 'class' => 'pd-cord-dim']),
        $s('g', ['class' => 'pd-cord-wheel'], [$s('circle', ['r' => 15, 'fill' => '#5d626a']), $holes]),
        $s('circle', ['r' => 2.6, 'class' => 'pd-cord-dim']),
    ]));
    $bead = tag('span', ['class' => 'pd-cord-bead'], [tag('span', ['class' => 'pd-ground'], ''), tag('span', [], ''), tag('span', [], ''), tag('span', [], '')]);
    $key = tag('button', with_class('pd-cord-key pd-paint pd-hand', $attrs) + ['type' => $type, 'data-tone' => $tone, 'disabled' => $disabled], [
        tag('span', ['class' => 'pd-cord-rope', 'aria-hidden' => 'true'], [tag('span', ['class' => 'pd-cord-line'], ''), $bead]),
        tag('span', ['class' => 'pd-sr-only'], $label),
    ]);
    return tag('div', ['class' => 'pd-cord pd-housing', 'data-words' => $words], [
        tag('span', ['class' => 'pd-cord-box'], [$head, $key, tag('span', ['class' => 'pd-cord-ring', 'aria-hidden' => 'true'], '')]),
        tag('span', ['class' => 'pd-cord-words', 'aria-hidden' => 'true'], [tag('b', [], $label), tag('small', ['class' => 'pd-cord-note'], $note ?? 'Pull and let go')]),
        tag('span', ['class' => 'pd-sr-only', 'role' => 'status'], ''),
    ]);
}
