{{-- Folds the sidebar, and opens it on a phone. --}}
@props(['label' => 'Menu', 'for' => 'side'])
<button {{ $attributes->class('pd-button')->merge(['type' => 'button', 'data-variant' => 'ghost', 'data-size' => 'icon']) }} data-pd-sidebar popovertarget="{{ $for }}" aria-label="{{ $label }}">
    <span class="pd-icon" aria-hidden="true"></span>
</button>
