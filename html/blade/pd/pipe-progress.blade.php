{{-- A pipe with a sight glass that fills. Without a value nobody knows how long. Set aria-valuenow on the bar to move it. --}}
@props(['label', 'value' => null, 'max' => 100, 'tone' => 'teal', 'show' => true, 'unit' => '%', 'flowing' => 'Flowing'])
@php
    $ratio = $value === null || ! $max ? 0 : max(0, min(1, $value / $max));
    $text = $value === null ? $flowing : ($unit === '%' ? round($ratio * 100).'%' : "$value $unit");
@endphp
<div {{ $attributes->class('pd-pipe-progress') }} data-tone="{{ $tone }}" @if ($unit !== '%') data-unit="{{ $unit }}" @endif>
    <div class="pd-pipe-head">
        <span>{{ $label }}</span>
        @if ($show)<span class="pd-pipe-readout" aria-hidden="true">{{ $text }}</span>@endif
    </div>
    <div class="pd-pipe-bar" role="progressbar" aria-label="{{ $label }}" aria-valuemin="0" aria-valuemax="{{ $max }}" @if ($value !== null) aria-valuenow="{{ round(max(0, min($max, $value))) }}" @endif aria-valuetext="{{ $text }}">
        <span class="pd-pipe-cast" aria-hidden="true"></span>
        <span class="pd-pipe-cap" aria-hidden="true"><span></span><span></span></span>
        <div class="pd-pipe-barrel" aria-hidden="true">
            <div class="pd-pipe-glass">
                <span class="pd-pipe-fill" style="--pd-value: {{ round($ratio, 4) }}"></span>
                <span class="pd-pipe-ticks"><span></span><span></span><span></span><span></span></span>
            </div>
        </div>
        <span class="pd-pipe-cap" aria-hidden="true"><span></span><span></span></span>
    </div>
</div>
