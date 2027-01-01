{{-- A page in the sidebar. It marks itself when it is the one that is open; current says it where the address does not. --}}
@props(['icon', 'badge' => null, 'current' => null])
@php $current ??= rtrim(url($attributes->get('href', '')), '/') === rtrim(url()->current(), '/'); @endphp
<a {{ $attributes->class('pd-sidebar-item') }} @if ($current) aria-current="page" @endif>
    <x-pd.icon :name="$icon" />
    <span>{{ $slot }}</span>
    @if ($badge !== null)<x-pd.badge variant="destructive">{{ $badge }}</x-pd.badge>@endif
</a>
