@props(['id' => 'side', 'label' => 'Main', 'header' => null, 'footer' => null])
<nav {{ $attributes->class('pd-sidebar') }} id="{{ $id }}" popover aria-label="{{ $label }}" wire:ignore.self>
    @if ($header)<div {{ $header->attributes->class('pd-sidebar-header') }}>{{ $header }}</div>@endif
    {{ $slot }}
    @if ($footer)<div {{ $footer->attributes->class('pd-sidebar-footer') }}>{{ $footer }}</div>@endif
</nav>
