{{-- Progress in whole steps, as the bolts of a flange, 3 to 16. Set aria-valuenow to move it. --}}
@props(['label', 'value', 'max' => 8, 'tone' => 'teal', 'done' => 'Done'])
@php
    $n = fn ($v) => rtrim(rtrim(number_format((float) $v, 2, '.', ''), '0'), '.');
    $at = fn ($deg, $r) => $n(cos(deg2rad($deg - 90)) * $r).' '.$n(sin(deg2rad($deg - 90)) * $r);
    $max = max(3, min(16, (int) $max));
    $value = (int) $value;
    // The order a fitter takes: the next is the one furthest from all that are tight.
    $apart = fn ($a, $b) => min(abs($a - $b), $max - abs($a - $b));
    $order = [0];
    while (count($order) < $max) {
        $order[] = collect(range(0, $max - 1))->diff($order)->sortByDesc(fn ($i) => min(array_map(fn ($t) => $apart($i, $t), $order)) * $max + $apart($i, end($order)))->first();
    }
    $hex = 'M10 0L5 8.66h-10L-10 0L-5 -8.66h10z';
@endphp
<div {{ $attributes->class('pd-bolts pd-housing pd-paint') }} role="progressbar" aria-label="{{ $label }}" aria-valuemin="0" aria-valuemax="{{ $max }}" aria-valuenow="{{ $value }}" aria-valuetext="{{ $value }} of {{ $max }}" data-tone="{{ $tone }}" data-done="{{ $done }}">
    <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <circle cy="7" r="92" fill="#000" opacity="0.16" />
        <circle class="pd-bolts-edge" cy="4" r="94" />
        <circle class="pd-bolts-flange" r="94" />
        <circle class="pd-bolts-face" r="52" />
        <circle class="pd-bolts-bore" r="46" />
        <path class="pd-bolts-lip" d="M-46 0a46 46 0 0 1 92 0a46 41.5 0 0 0 -92 0z" />
        @foreach ($order as $step => $place)
            <g transform="translate({{ $at($place / $max * 360, 73) }}) scale({{ $max > 12 ? 0.86 : 1 }})">
                <circle class="pd-bolt-seat" r="13" />
                <g class="pd-bolt" @if ($step < $value) data-tight @endif>
                    <g class="pd-bolt-shadow" opacity="0.24"><path d="{{ $hex }}" fill="#000" /></g>
                    <g class="pd-bolt-head">
                        <path d="{{ $hex }}" fill="#4b4f57" />
                        <circle r="7.4" fill="#646973" />
                        <path class="pd-bolt-mark" d="M-9 -1.7h18v3.4h-18z" />
                    </g>
                </g>
            </g>
        @endforeach
    </svg>
    <span class="pd-bolts-words" aria-hidden="true">
        <span><b class="pd-bolts-now">{{ $value }}</b><small>/{{ $max }}</small></span>
        <small class="pd-bolts-note">{{ $value >= $max ? $done : $label }}</small>
    </span>
</div>
