{{-- A key in a socket that stays in when chosen. A checkbox, so it is sent with a form and takes wire:model. --}}
@props(['name', 'label', 'tone' => 'teal', 'checked' => false, 'value' => '1', 'id' => null])
@php
    $id ??= trim(preg_replace('/[^\w-]+/', '-', $name), '-');
    $on = (bool) old($name, $checked);
@endphp
<label class="pd-press pd-housing pd-hand" for="{{ $id }}">
    <input {{ $attributes->merge(['type' => 'checkbox', 'class' => 'pd-sr-only', 'id' => $id, 'name' => $name, 'value' => $value]) }} @checked($on)>
    <span class="pd-press-socket pd-slot" aria-hidden="true">
        <span class="pd-press-hole">
            <span class="pd-press-key">
                <span class="pd-press-top pd-paint" data-tone="cream"></span>
                <span class="pd-press-top pd-press-painted pd-paint" data-tone="{{ $tone }}">
                    <span class="pd-sw-tick" @if ($on) data-on @endif><span></span></span>
                </span>
            </span>
        </span>
    </span>
    <span>{{ $label }}</span>
</label>
