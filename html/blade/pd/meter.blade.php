{{-- How full something is: a rack, a budget. tone: success, warning or destructive. --}}
@props(['label', 'value', 'min' => 0, 'max' => 100, 'tone' => 'default', 'valueText' => null])
@php $part = round(max(0, min(100, ($value - $min) / (($max - $min) ?: 1) * 100)), 2); @endphp
<div {{ $attributes->class('pd-meter')->style(["--pd-value:$part"])->merge($tone === 'default' ? [] : ['data-tone' => $tone]) }} role="meter" aria-label="{{ $label }}" aria-valuemin="{{ $min }}" aria-valuemax="{{ $max }}" aria-valuenow="{{ $value }}" @if ($valueText !== null) aria-valuetext="{{ $valueText }}" @endif>
    <span class="pd-meter-label" aria-hidden="true">{{ $label }}</span>
    <span class="pd-meter-value" aria-hidden="true">{{ $valueText ?? round($part) . '%' }}</span>
    <div class="pd-meter-track"></div>
</div>
