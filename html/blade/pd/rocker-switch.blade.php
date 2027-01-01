{{-- The mains switch of a machine. It is a checkbox, so it is sent with a form and takes wire:model. --}}
@props(['name', 'label', 'hint' => null, 'tone' => 'ink', 'checked' => false, 'value' => '1', 'id' => null])
@php $id ??= trim(preg_replace('/[^\w-]+/', '-', $name), '-'); @endphp
<div class="pd-rocker pd-housing">
    <span class="pd-rocker-plate pd-plate">
        <span class="pd-rocker-key pd-slot pd-paint pd-hand" data-tone="{{ $tone }}">
            <input {{ $attributes->merge(['type' => 'checkbox', 'role' => 'switch', 'id' => $id, 'name' => $name, 'value' => $value]) }} @checked(old($name, $checked)) @if ($hint) aria-describedby="{{ $id }}-hint" @endif>
            <span class="pd-rocker-side" aria-hidden="true"></span>
            <span class="pd-rocker-face" aria-hidden="true">
                <span><span class="pd-rocker-lamp"></span><span class="pd-rocker-top"></span></span>
                <span><span class="pd-rocker-ring"></span><span class="pd-rocker-low"></span></span>
            </span>
        </span>
    </span>
    <label class="pd-control-words" for="{{ $id }}">
        <b>{{ $label }}</b>
        @if ($hint)<small id="{{ $id }}-hint">{{ $hint }}</small>@endif
    </label>
</div>
