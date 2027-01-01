{{-- Drawers on rails: one <x-pd.drawer-stack-item> for each. A change sends pd:change. stack names it and its drawers, room is how deep a tray is, in pixels. --}}
@props(['label', 'room' => 168, 'stack' => null])
<div {{ $attributes->class('pd-drawers pd-housing pd-plate') }} @if ($stack !== null) id="{{ $stack }}" @endif role="group" aria-label="{{ $label }}" style="--room: {{ (int) $room }}px">
    <div class="pd-drawers-slot pd-slot">
        <div class="pd-drawers-box">{{ $slot }}</div>
    </div>
</div>
