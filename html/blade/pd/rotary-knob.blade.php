{{-- A knob over a range input: it takes name and wire:model. format says how the value reads: '{n} days'. --}}
@props(['label', 'value' => null, 'min' => 0, 'max' => 100, 'step' => 1, 'marks' => 5, 'format' => '{n}', 'tone' => 'ink', 'name' => null, 'disabled' => false])
@php
    $n = fn ($v) => rtrim(rtrim(number_format((float) $v, 2, '.', ''), '0'), '.');
    $at = fn ($deg, $r) => $n(cos(deg2rad($deg - 90)) * $r).' '.$n(sin(deg2rad($deg - 90)) * $r);
    $value = ($name ? old($name, $value) : $value) ?? $min;
    $text = str_replace('{n}', (string) $value, $format);
    $turned = 'transform: rotate('.$n(($value - $min) / (($max - $min) ?: 1) * 280 - 140).'deg)';
    // Eighteen flutes round the edge.
    $flute = 360 / 18;
    $grip = 'M'.$at(0, 53);
    for ($i = 0; $i < 18; $i++) {
        $grip .= 'A53 53 0 0 1 '.$at($i * $flute + $flute * 0.62, 53).'Q'.$at($i * $flute + $flute * 0.81, 48.4).' '.$at(($i + 1) * $flute, 53);
    }
    $grip .= 'Z';
    $count = max(1, ($marks - 1) * 5);
@endphp
<div class="pd-knob pd-housing" data-format="{{ $format }}">
    <div class="pd-knob-face pd-paint" data-tone="{{ $tone }}">
        <input {{ $attributes->merge(['type' => 'range', 'name' => $name, 'min' => $min, 'max' => $max, 'step' => $step, 'value' => $value, 'aria-label' => $label, 'aria-valuetext' => $text]) }} @disabled($disabled)>
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
            @for ($i = 0; $i <= $count; $i++)
                @php
                    $deg = $i / $count * 280 - 140;
                    $big = $i % 5 === 0;
                    [$x1, $y1] = explode(' ', $at($deg, $big ? 65 : 68));
                    [$x2, $y2] = explode(' ', $at($deg, 74));
                @endphp
                <line class="pd-knob-tick" x1="{{ $x1 }}" y1="{{ $y1 }}" x2="{{ $x2 }}" y2="{{ $y2 }}" stroke-linecap="round" stroke-width="{{ $big ? 3 : 2 }}" @if ($min + ($max - $min) * $i / $count <= $value + 1e-6) data-on @endif />
            @endfor
            @for ($i = 0; $i <= $count; $i += 5)
                @php [$tx, $ty] = explode(' ', $at($i / $count * 280 - 140, 87)); @endphp
                <text x="{{ $tx }}" y="{{ $n($ty + 4) }}" text-anchor="middle">{{ round($min + ($max - $min) * $i / $count, 2) }}</text>
            @endfor
            <circle class="pd-knob-well" cy="2" r="59" />
            <ellipse cy="13" rx="52" ry="51" fill="#000" opacity="0.22" />
            <g transform="translate(0 7)"><g class="pd-knob-turn" style="{{ $turned }}"><path class="pd-knob-foot" d="{{ $grip }}" /></g></g>
            <g transform="translate(0 -2)">
                <g class="pd-knob-turn" style="{{ $turned }}">
                    <path class="pd-knob-wall" d="{{ $grip }}" />
                    <circle class="pd-knob-cap" r="42" />
                    <rect class="pd-knob-pointer" x="-2.4" y="-51" width="4.8" height="24" rx="2.4" />
                </g>
                <path d="M-42 0a42 42 0 0 1 84 0a42 38.5 0 0 0 -84 0z" fill="#000" opacity="0.16" />
                <circle class="pd-knob-edge" r="42" fill="none" stroke-width="1.2" opacity="0.7" />
            </g>
        </svg>
    </div>
    <span class="pd-knob-value" aria-hidden="true">{{ $text }}</span>
    <span class="pd-knob-label" aria-hidden="true">{{ $label }}</span>
</div>
