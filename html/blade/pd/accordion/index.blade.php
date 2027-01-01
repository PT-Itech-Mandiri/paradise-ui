{{-- Questions that open. one="questions" lets one be open at a time: a name that no other accordion on the page has. --}}
@props(['one' => null])
<div {{ $attributes->class('pd-accordion') }}>{{ $slot }}</div>
