@props(['name'])
<span {{ $attributes->class('pd-icon')->merge(['data-icon' => $name, 'aria-hidden' => 'true']) }}></span>
