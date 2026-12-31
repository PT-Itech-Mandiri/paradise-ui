{{-- The box scrolls, not the page. Write <thead> and <tbody> in the slot; data-align="end" puts a column to the right. --}}
@props(['label'])
<div {{ $attributes->class('pd-table-box') }} role="region" aria-label="{{ $label }}" tabindex="0">
    <table class="pd-table" aria-label="{{ $label }}">{{ $slot }}</table>
</div>
