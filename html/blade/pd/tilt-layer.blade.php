{{-- Something that stands before a tilt card (depth above 0) or behind it (below 0), in pixels. --}}
@props(['depth' => 40])
<div {{ $attributes->class('pd-tilt-layer')->merge(['data-depth' => $depth]) }}>{{ $slot }}</div>
