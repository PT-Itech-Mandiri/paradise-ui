{{-- pressed says that it is on or off: :pressed="$bold". --}}
@props(['icon' => null, 'pressed' => null])
@php
    $tag = $attributes->has('href') ? 'a' : 'button';
    $more = ($tag === 'button' ? ['type' => 'button'] : []) + ($pressed === null ? [] : ['aria-pressed' => $pressed ? 'true' : 'false']);
@endphp
<{{ $tag }} {{ $attributes->class('pd-toolbar-button')->merge($more) }}>
    @if ($icon)<x-pd.icon :name="$icon" />@endif
    {{ $slot }}
</{{ $tag }}>
