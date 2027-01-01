@props(['icon', 'active' => false, 'badge' => 0, 'badgeLabel' => 'new'])
@php($tag = $attributes->has('href') ? 'a' : 'button')
<{{ $tag }} {{ $attributes->class('pd-bottom-bar-item')->merge($tag === 'button' ? ['type' => 'button'] : []) }} @if ($active) aria-current="page" @endif>
    <span class="pd-bottom-bar-icon" aria-hidden="true">
        <x-pd.icon :name="$icon" />
        @if ($badge)<span class="pd-bottom-bar-count">{{ $badge > 99 ? '99+' : $badge }}</span>@endif
    </span>
    <span class="pd-bottom-bar-name">{{ $slot }}</span>
    @if ($badge)<span class="pd-sr-only">, {{ $badge }} {{ $badgeLabel }}</span>@endif
</{{ $tag }}>
