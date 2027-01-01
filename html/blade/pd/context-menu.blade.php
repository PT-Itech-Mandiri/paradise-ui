{{--
  The menu of the right mouse button, or of a long press. The slot target is what it opens on, the rest are its lines:
  <x-pd.context-menu id="row"><x-slot:target>Right click</x-slot:target><x-pd.menu.item>Open</x-pd.menu.item></x-pd.context-menu>
--}}
@props(['id', 'target', 'label' => null, 'box' => false])
<div {{ $target->attributes->merge($attributes->getAttributes())->class('pd-context-menu-trigger') }} data-context-menu="{{ $id }}" @if ($box) data-box @endif tabindex="0">{{ $target }}</div>
<div class="pd-menu" id="{{ $id }}" popover="manual" data-context data-align="start" role="menu" tabindex="-1" @if ($label) aria-label="{{ $label }}" @endif wire:ignore.self>
    {{ $slot }}
</div>
