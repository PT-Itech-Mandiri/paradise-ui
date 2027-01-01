{{-- The browser's own scrolling with a thin bar. Give it its height: <x-pd.scroll-area label="Sizes" style="height: 13rem">. --}}
@props(['label' => null])
<div {{ $attributes->class('pd-scroll-area') }}>
    <div class="pd-scroll-view" tabindex="0" @if ($label) role="region" aria-label="{{ $label }}" @endif>{{ $slot }}</div>
</div>
