{{-- A small line without axes, beside a number. --}}
@props(['label', 'values', 'color' => null])
@php
    $values = array_values(collect($values)->all());
    [$low, $high] = $values ? [min($values), max($values)] : [0, 0];
    $points = collect($values)->map(fn ($v, $i) => round($i / max(1, count($values) - 1) * 100, 2) . ',' . round(28 - ($v - $low) / (($high - $low) ?: 1) * 24, 2))->implode(' ');
@endphp
<svg {{ $attributes->class('pd-sparkline')->merge($color === null ? [] : ['style' => "stroke:$color"]) }} role="img" aria-label="{{ $label }}" viewBox="0 0 100 32" preserveAspectRatio="none"><polyline points="{{ $points }}"/></svg>
