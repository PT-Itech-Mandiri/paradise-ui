{{-- A tick that is drawn from left to right. It is decoration: say in words what it means. --}}
@props(['on' => false])
<span {{ $attributes->class('pd-drawn-tick')->merge(['aria-hidden' => 'true']) }} @if ($on) data-on @endif><span><svg viewBox="0 0 24 24"><path d="M4.5 12.8l4.9 4.9L19.8 6.6" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"></path></svg></span></span>
