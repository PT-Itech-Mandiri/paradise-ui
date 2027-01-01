{{-- A ribbed cap in a deep slot. It is a checkbox, so it is sent with a form and takes wire:model. --}}
@props(['name', 'label' => null, 'tone' => 'teal', 'checked' => false, 'value' => '1', 'id' => null])
@php $id ??= trim(preg_replace('/[^\w-]+/', '-', $name), '-'); @endphp
<div class="pd-toggle3d pd-housing">
    <span class="pd-toggle3d-slot pd-slot pd-hand">
        <input {{ $attributes->merge(array_filter(['type' => 'checkbox', 'role' => 'switch', 'id' => $id, 'name' => $name, 'value' => $value, 'aria-label' => $label === null ? 'Toggle' : null], fn ($v) => $v !== null)) }} @checked(old($name, $checked))>
        <span class="pd-toggle3d-floors pd-paint" data-tone="{{ $tone }}" aria-hidden="true"><span class="pd-toggle3d-floor"></span></span>
        <span class="pd-toggle3d-one" data-tone="{{ $tone }}" aria-hidden="true"></span>
        <span class="pd-toggle3d-zero" aria-hidden="true"></span>
        <span class="pd-toggle3d-cap pd-paint pd-cap" data-tone="cream" aria-hidden="true"><span></span><span></span><span></span></span>
    </span>
    @if ($label !== null)<label for="{{ $id }}">{{ $label }}</label>@endif
</div>
