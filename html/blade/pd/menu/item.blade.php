@props(['icon' => null, 'keys' => null, 'danger' => false])
@php
    $tag = $attributes->has('href') ? 'a' : 'button';
    $more = ['role' => $attributes->has('aria-checked') ? 'menuitemcheckbox' : 'menuitem', 'tabindex' => '-1']
        + ($tag === 'button' ? ['type' => 'button'] : [])
        + ($danger ? ['data-variant' => 'destructive'] : []);
@endphp
<{{ $tag }} {{ $attributes->class('pd-menu-item')->merge($more) }}>
    @if ($icon)<x-pd.icon :name="$icon" />@endif
    {{ $slot }}
    @if ($keys)<kbd class="pd-menu-keys">{{ $keys }}</kbd>@endif
</{{ $tag }}>
