{{-- A button with only a picture. label is what a reader hears and what shows over it. --}}
@props(['label', 'icon', 'variant' => 'ghost', 'size' => 'icon', 'tip' => true])
<x-pd.button :$variant :$size :$icon {{ $attributes->merge(['aria-label' => $label] + ($tip ? ['data-tip' => $label] : [])) }} />
