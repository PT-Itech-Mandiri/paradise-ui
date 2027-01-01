@props(['label' => 'Loading'])
<span {{ $attributes->class('pd-spinner') }} role="status" aria-label="{{ $label }}"></span><?php /* No space after it: PHP takes the end of this line away. */ ?>
