@props(['quiet' => false, 'external' => false])
<a {{ $attributes->class('pd-link')->merge($external ? ['target' => '_blank', 'rel' => 'noreferrer'] : []) }} @if ($quiet) data-quiet @endif>{{ $slot }}</a><?php /* No space after it: PHP takes the end of this line away. */ ?>
