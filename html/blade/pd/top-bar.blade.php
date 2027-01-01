{{-- The bar over a page. What is in <x-slot:end> stands at the other end. --}}
@props(['end' => null])
<header {{ $attributes->class('pd-top-bar') }}>
    {{ $slot }}
    @if ($end)<span class="pd-space"></span>{{ $end }}@endif
</header>
