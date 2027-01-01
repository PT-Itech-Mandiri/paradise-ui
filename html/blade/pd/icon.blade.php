@props(['name'])
<span {{ $attributes->class('pd-icon')->merge(['data-icon' => $name, 'aria-hidden' => 'true']) }}></span><?php /* No space after it: PHP takes the end of this line away. */ ?>
