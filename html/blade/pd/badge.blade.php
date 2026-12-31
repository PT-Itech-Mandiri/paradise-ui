@props(['variant' => 'neutral', 'dot' => false])
<span {{ $attributes->class('pd-badge')->merge($variant === 'neutral' ? [] : ['data-variant' => $variant]) }} @if ($dot) data-dot @endif>{{ $slot }}</span>
