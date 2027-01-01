@props(['variant' => 'neutral', 'dot' => false])
<span {{ $attributes->class('pd-badge')->merge($variant === 'neutral' ? [] : ['data-variant' => $variant]) }} @if ($dot) data-dot @endif>{{ $slot }}</span><?php /* No space after it: PHP takes the end of this line away. */ ?>
