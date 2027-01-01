{{-- The largest first, with names and numbers written out. With top the smaller ones are one line, rest, at the end. --}}
@props(['label', 'items', 'top' => null, 'rest' => 'Other', 'format' => null])
@php
    $format ??= fn ($n) => rtrim(rtrim(number_format((float) $n, 3), '0'), '.');
    $lines = collect($items)->sortDesc()->map(fn ($value, $name) => [$name, $value, false])->values();
    if ($top !== null && $lines->count() > $top + 1) {
        $lines = $lines->take($top)->push([$rest, $lines->slice($top)->sum(1), true]);
    }
    $most = max(0, $lines->max(1) ?? 0) ?: 1;
@endphp
<ol {{ $attributes->class('pd-chart') }} data-kind="rank" aria-label="{{ $label }}">
    @foreach ($lines as [$name, $value, $other])
        <li @if ($other) data-other @endif>
            <span class="pd-rank-head"><span>{{ $name }}</span><b>{{ $format($value) }}</b></span>
            <span class="pd-rank-bar" aria-hidden="true"><span style="width:{{ round(max(0, $value) / $most * 100, 2) }}%"></span></span>
        </li>
    @endforeach
</ol>
