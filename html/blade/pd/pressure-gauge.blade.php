{{-- A gauge with a needle, over a range input: it takes name and wire:model. With interactive false it only shows. --}}
@props(['label', 'value' => 6.5, 'min' => 0, 'max' => 12, 'step' => 0.5, 'unit' => 'bar', 'name' => null, 'interactive' => true, 'disabled' => false])
@php
    $n = fn ($v) => rtrim(rtrim(number_format((float) $v, 2, '.', ''), '0'), '.');
    $at = fn ($deg, $r) => $n(cos(deg2rad($deg - 90)) * $r).' '.$n(sin(deg2rad($deg - 90)) * $r);
    $value = max($min, min($max, $name ? old($name, $value) : $value));
    $ratio = ($value - $min) / (($max - $min) ?: 1);
    $text = "$value $unit, ".($ratio >= 0.85 ? 'High' : ($ratio >= 0.6 ? 'Watch' : 'Safe'));
    $arc = fn ($from, $to) => 'M'.$at($from, 65).'A65 65 0 '.($to - $from > 180 ? 1 : 0).' 1 '.$at($to, 65);
@endphp
<div @if (! $interactive) {{ $attributes->class('pd-gauge pd-housing') }} role="meter" aria-label="{{ $label }}" aria-valuemin="{{ $min }}" aria-valuemax="{{ $max }}" aria-valuenow="{{ $value }}" aria-valuetext="{{ $text }}" data-step="{{ $step }}" @else class="pd-gauge pd-housing" @endif data-unit="{{ $unit }}">
    @if ($interactive)
        <input {{ $attributes->merge(['type' => 'range', 'name' => $name, 'min' => $min, 'max' => $max, 'step' => $step, 'value' => $value, 'aria-label' => $label, 'aria-valuetext' => $text]) }} @disabled($disabled)>
    @endif
    <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <circle cy="6" r="92" fill="#000" opacity="0.16" />
        <circle class="pd-gauge-rim" cy="2" r="93" />
        <circle class="pd-gauge-case" cy="-1" r="92" />
        @foreach ([45, 135, 225, 315] as $deg)
            <g class="pd-gauge-screw" transform="translate({{ $at($deg, 84) }})"><circle r="3.8" stroke-width="1" /><path d="M-2 2L2 -2" stroke-width="1.3" /></g>
        @endforeach
        <circle class="pd-gauge-rim" r="75.5" />
        <circle class="pd-gauge-face" r="74" />
        <path class="pd-gauge-lip" d="M-74 0a74 74 0 0 1 148 0a74 69 0 0 0 -148 0z" />
        <path class="pd-gauge-safe" d="{{ $arc(-135, -135 + 270 * 0.59) }}" fill="none" stroke-width="4" />
        <path d="{{ $arc(-135 + 270 * 0.6, -135 + 270 * 0.84) }}" fill="none" stroke="#e0ab00" stroke-width="4" />
        <path class="pd-gauge-high" d="{{ $arc(-135 + 270 * 0.85, 135) }}" fill="none" stroke-width="4" />
        @for ($i = 0; $i <= 24; $i++)
            @php
                $deg = -135 + $i / 24 * 270;
                $major = $i % 4 === 0;
                [$x1, $y1] = explode(' ', $at($deg, $major ? 53 : 57));
                [$x2, $y2] = explode(' ', $at($deg, 62));
                [$tx, $ty] = explode(' ', $at($deg, 43));
            @endphp
            <g>
                <line class="pd-gauge-mark" x1="{{ $x1 }}" y1="{{ $y1 }}" x2="{{ $x2 }}" y2="{{ $y2 }}" stroke-width="{{ $major ? 2 : 1 }}" />
                @if ($major)<text x="{{ $tx }}" y="{{ $n($ty + 3.6) }}" text-anchor="middle">{{ round($min + ($max - $min) * $i / 24, 1) }}</text>@endif
            </g>
        @endfor
        <g class="pd-gauge-needle" style="transform: rotate({{ $n(-135 + $ratio * 270) }}deg)">
            <path d="M-2.4 17L-0.9 -58h1.8L2.4 17Z" opacity="0.16" transform="translate(1.5 3)" />
            <path d="M-2.6 17L-0.9 -58h1.8L2.6 17Z" />
            <rect x="-4" y="9" width="8" height="11" rx="2" />
        </g>
        <circle class="pd-gauge-pin-foot" cy="1.5" r="8" />
        <circle class="pd-gauge-pin" r="7.5" />
        <circle class="pd-gauge-dot" r="2" />
    </svg>
    <span class="pd-gauge-value pd-slot" aria-hidden="true">{{ number_format((float) $value, $step < 1 ? 1 : 0, '.', '') }} {{ $unit }}</span>
</div>
