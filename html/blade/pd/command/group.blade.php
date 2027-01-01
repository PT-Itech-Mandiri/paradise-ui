@props(['id', 'label'])
<div {{ $attributes->class('pd-command-group') }} role="group" aria-labelledby="{{ $id }}">
    <div class="pd-menu-label" id="{{ $id }}">{{ $label }}</div>
    {{ $slot }}
</div>
