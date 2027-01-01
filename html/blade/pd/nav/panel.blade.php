{{-- A name that opens more links: <x-pd.nav.panel label="Goods"><x-pd.nav.card href="/pipe" title="Pipe" icon="package">...</x-pd.nav.card></x-pd.nav.panel> --}}
@props(['label', 'id' => null])
@php $id ??= 'nav-'.Str::slug($label); @endphp
<li>
    <button class="pd-nav-link" type="button" popovertarget="{{ $id }}" aria-expanded="false">{{ $label }}</button>
    <div {{ $attributes->class('pd-popover pd-nav-panel')->merge(['data-align' => 'center']) }} id="{{ $id }}" popover wire:ignore.self>
        <ul class="pd-nav-grid">{{ $slot }}</ul>
    </div>
</li>
