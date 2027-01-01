{{-- One drawer of <x-pd.drawer-stack>. id names it in pd:change and in its address; open is the one that stands out. --}}
@props(['id', 'label', 'note' => null, 'open' => false])
@aware(['stack' => null])
@php($at = ($stack ?? 'drawer') . '-' . $id)
<div class="pd-drawer-one" data-id="{{ $id }}" @if ($open) data-open @endif>
    <h3>
        <button type="button" class="pd-drawer-front" id="{{ $at }}-l" aria-expanded="{{ $open ? 'true' : 'false' }}" aria-controls="{{ $at }}">
            <span class="pd-drawer-card">{{ $label }}</span>
            @if ($note !== null)<span class="pd-drawer-note">{{ $note }}</span>@endif
            <span class="pd-drawer-grip" aria-hidden="true"></span>
        </button>
    </h3>
    <div class="pd-drawer-run">
        <div class="pd-drawer-tray pd-slot" id="{{ $at }}" role="region" aria-labelledby="{{ $at }}-l">
            <div {{ $attributes->class('pd-drawer-inside') }}>{{ $slot }}</div>
        </div>
    </div>
</div>
