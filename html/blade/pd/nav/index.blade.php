{{-- The links over a site: <x-pd.nav><x-pd.nav.item href="/">Home</x-pd.nav.item></x-pd.nav>. The link to this page is marked by itself. --}}
@props(['label' => 'Main'])
<nav {{ $attributes->class('pd-nav') }} aria-label="{{ $label }}">
    <ul class="pd-nav-list">{{ $slot }}</ul>
</nav>
