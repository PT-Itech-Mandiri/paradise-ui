{{-- A slider with a loose cap and the number in a sign. format says how it reads, with {} for the number. --}}
@props(['name', 'label', 'value' => 40, 'min' => 0, 'max' => 100, 'step' => 1, 'tone' => 'red', 'format' => '{}'])
@php $now = old($name, $value); @endphp
<div class="pd-bubble pd-housing" data-format="{{ $format }}">
    <input {{ $attributes->merge(['type' => 'range', 'name' => $name, 'value' => $now, 'min' => $min, 'max' => $max, 'step' => $step, 'aria-label' => $label, 'aria-valuetext' => str_replace('{}', $now, $format), 'data-paint' => $tone]) }}>
</div>
