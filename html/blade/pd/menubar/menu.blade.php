@props(['id', 'label'])
<button {{ $attributes->class('pd-menubar-trigger') }} type="button" role="menuitem" id="{{ $id }}-button" popovertarget="{{ $id }}" aria-haspopup="menu" aria-expanded="false">{{ $label }}</button>
<div class="pd-menu" id="{{ $id }}" popover role="menu" tabindex="-1" aria-labelledby="{{ $id }}-button" data-align="start" wire:ignore.self>
    {{ $slot }}
</div>
