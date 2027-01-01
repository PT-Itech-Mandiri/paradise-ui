{{-- A cast handwheel on a flange, over a range input: it takes name and wire:model. --}}
@props(['label', 'value' => 3, 'min' => 0, 'max' => 10, 'step' => 1, 'unit' => null, 'tone' => 'red', 'name' => null, 'disabled' => false, 'id' => null])
@php
    $n = fn ($v) => rtrim(rtrim(number_format((float) $v, 2, '.', ''), '0'), '.');
    $value = $name ? old($name, $value) : $value;
    $id ??= 'dial-'.trim(preg_replace('/[^a-z0-9]+/i', '-', $name ?? $label), '-');
    $notches = (int) round(($max - $min) / $step);
    $turned = 'transform: rotate('.$n(($value - $min) / (($max - $min) ?: 1) * 270 - 135).'deg)';
    // A handwheel with five finger notches.
    $on = fn ($k, $d) => $n(cos($k / 5 * 2 * M_PI) * $d).' '.$n(sin($k / 5 * 2 * M_PI) * $d);
    $rim = 'M'.$on(0, 63);
    for ($i = 0; $i < 5; $i++) {
        $rim .= 'A63 63 0 0 1 '.$on($i + 0.36, 63).'Q'.$on($i + 0.44, 61.425).' '.$on($i + 0.5, 58.5).'Q'.$on($i + 0.56, 61.425).' '.$on($i + 0.64, 63).'A63 63 0 0 1 '.$on($i + 1, 63);
    }
@endphp
<div class="pd-dial pd-housing pd-paint" data-tone="{{ $tone }}" @if ($unit) data-unit="{{ $unit }}" @endif>
    <input {{ $attributes->merge(['type' => 'range', 'name' => $name, 'min' => $min, 'max' => $max, 'step' => $step, 'value' => $value, 'aria-label' => $label, 'aria-valuetext' => $unit ? "$value $unit" : $value]) }} @disabled($disabled)>
    <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <defs>
            <mask id="{{ $id }}-wheel">
                <rect x="-100" y="-100" width="200" height="200" fill="black" />
                <path d="{{ $rim }}Z" fill="white" />
                <circle r="47" fill="black" />
                <circle r="35" fill="white" />
                @foreach ([0, 72, 144, 216, 288] as $deg)
                    <rect x="-5" y="-50" width="10" height="20" rx="3" fill="white" transform="rotate({{ $deg }})" />
                @endforeach
            </mask>
        </defs>
        <circle cy="5" r="92" fill="#000" opacity="0.16" />
        <circle class="pd-dial-rim" cy="2" r="92" />
        <circle class="pd-dial-case" cy="-1" r="91" />
        <circle class="pd-dial-well" r="56" />
        <path d="M-56 0a56 56 0 0 1 112 0a56 52 0 0 0 -112 0z" fill="#000" opacity="0.16" />
        @for ($i = 0; $i <= $notches; $i++)
            @php
                $a = deg2rad(-135 + $i * 270 / $notches - 90);
                $long = $notches <= 12 || $i % 5 === 0;
                $from = $long ? 68.5 : 71;
                $line = ['x1' => $n(cos($a) * $from), 'y1' => $n(sin($a) * $from - 1), 'x2' => $n(cos($a) * 77), 'y2' => $n(sin($a) * 77 - 1), 'stroke-width' => $long ? 4.4 : 3, 'stroke-linecap' => 'round'];
                $tick = new \Illuminate\View\ComponentAttributeBag($line);
            @endphp
            <g class="pd-dial-tick" @if ($min + $i * $step <= $value) data-on @endif><line {{ $tick }} /><line {{ $tick }} /></g>
        @endfor
        <ellipse cy="13" rx="60" ry="58" fill="#000" opacity="0.2" />
        <g transform="translate(0 7)">
            <g class="pd-dial-turn" style="{{ $turned }}"><g mask="url(#{{ $id }}-wheel)"><rect class="pd-dial-wall" x="-70" y="-70" width="140" height="140" /></g></g>
        </g>
        <g transform="translate(0 -3)">
            <g class="pd-dial-turn" style="{{ $turned }}">
                <g mask="url(#{{ $id }}-wheel)">
                    <rect class="pd-dial-cap" x="-70" y="-70" width="140" height="140" />
                    <circle class="pd-dial-dim" r="47.5" fill="none" stroke-width="3" />
                    <circle class="pd-dial-edge" r="62.4" fill="none" stroke-width="1.2" />
                </g>
                <path class="pd-dial-pointer" d="M-3.2 -60.5h6.4v11a3.2 3.2 0 0 1 -6.4 0z" />
            </g>
            <circle class="pd-dial-foot" cy="2" r="34" />
            <circle class="pd-dial-hub" r="33" />
            <path class="pd-dial-lip" d="M-33 0a33 33 0 0 0 66 0a33 30.5 0 0 1 -66 0z" />
        </g>
    </svg>
    <span class="pd-dial-words" aria-hidden="true"><b class="pd-dial-value">{{ $value }}</b>@if ($unit)<small>{{ $unit }}</small>@endif</span>
</div>
