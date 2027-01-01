{{-- How far a task is, from 0 to max. Without a value nobody knows, and it only moves. --}}
@props(['label', 'value' => null, 'max' => 100, 'show' => true])
@php $part = $value === null ? null : max(0, min(100, $value / $max * 100)); @endphp
<div {{ $attributes->class('pd-progress')->style($part === null ? [] : ["--pd-value:$part"]) }} role="progressbar" aria-label="{{ $label }}" aria-valuemin="0" aria-valuemax="{{ $max }}" @if ($value !== null) aria-valuenow="{{ $value }}" @endif>
    @if ($show)<span class="pd-progress-label" aria-hidden="true">{{ $label }}</span>@endif
    @if ($show && $part !== null)<span class="pd-progress-value" aria-hidden="true">{{ round($part) }}%</span>@endif
    <div class="pd-progress-track"></div>
</div>
