{{-- Parts of a whole, up to five, with the numbers beside the ring. parts is name => value. --}}
@props(['label', 'parts', 'total' => null, 'totalLabel' => null, 'format' => null, 'colors' => []])
@php
    $format ??= fn ($n) => rtrim(rtrim(number_format((float) $n, 3), '0'), '.');
    $parts = collect($parts);
    $sum = $parts->sum();
@endphp
<figure {{ $attributes->class('pd-chart') }} data-kind="donut" aria-label="{{ $label }}">
    <div class="pd-chart-ring" aria-hidden="true">
        <span class="pd-chart-total"><b>{{ $total ?? $format($sum) }}</b>@if ($totalLabel)<span>{{ $totalLabel }}</span>@endif</span>
    </div>
    <ul class="pd-chart-parts">
        @foreach ($parts as $name => $value)
            <li data-value="{{ $value }}" @isset($colors[$loop->index]) data-color="{{ $colors[$loop->index] }}" @endisset>
                <span class="pd-chart-key" aria-hidden="true" style="--pd-colour:{{ $colors[$loop->index] ?? 'var(--chart-' . ($loop->index % 5 + 1) . ')' }}"></span>
                <span class="pd-chart-name">{{ $name }}</span>
                <b>{{ $format($value) }}</b>
                <span class="pd-chart-share">{{ $sum ? round($value / $sum * 100) : 0 }}%</span>
            </li>
        @endforeach
    </ul>
</figure>
