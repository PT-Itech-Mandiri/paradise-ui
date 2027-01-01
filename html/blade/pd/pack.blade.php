{{-- One pack of <x-pd.pack-opening>: the front slot is printed on the wrapper, then <x-pd.pack-card> for each card. --}}
@props(['id', 'label', 'front'])
<div {{ $attributes->class('pd-pack') }} data-id="{{ $id }}" data-label="{{ $label }}">
    <div class="pd-pack-front">{{ $front }}</div>
    <ol class="pd-pack-cards">{{ $slot }}</ol>
</div>
