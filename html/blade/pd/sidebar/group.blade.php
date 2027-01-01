@props(['label' => null])
<div {{ $attributes->class('pd-sidebar-group') }}>
    @if ($label)<p class="pd-sidebar-label">{{ $label }}</p>@endif
    {{ $slot }}
</div>
