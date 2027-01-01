{{-- A card with weight. What is in it may be <x-pd.tilt-layer>s. --}}
@props(['max' => 11, 'scale' => 1.03, 'lean' => false, 'disabled' => false, 'radius' => '18px'])
<div {{ $attributes->class('pd-tilt')->merge(['data-max' => $max, 'data-scale' => $scale, 'style' => "--tilt-radius:$radius"]) }} @if ($lean) data-lean @endif @if ($disabled) data-disabled @endif>
    <span class="pd-tilt-shadow" aria-hidden="true"></span>
    <div class="pd-tilt-body">
        <span class="pd-tilt-edge" aria-hidden="true"></span>
        <div class="pd-tilt-face">{{ $slot }}</div>
    </div>
</div>
