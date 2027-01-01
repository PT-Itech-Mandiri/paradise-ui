{{-- A combination lock for a short code. Say whether it is right on the event pd:check, and ask the server there. --}}
@props(['name', 'label', 'length' => 4, 'tone' => 'navy', 'wrong' => 'That is not the code', 'right' => 'Open', 'id' => null])
@php $id ??= trim(preg_replace('/[^\w-]+/', '-', $name), '-'); @endphp
<div class="pd-lock pd-housing" style="--pd-n: {{ (int) $length }}" data-state="shut" data-right="{{ $right }}" data-wrong="{{ $wrong }}">
    <span class="pd-lock-top" aria-hidden="true"><span class="pd-lock-shackle"></span></span>
    <div class="pd-lock-body pd-paint" data-tone="{{ $tone }}">
        <div class="pd-lock-window">
            <input {{ $attributes->merge(['id' => $id, 'name' => $name, 'inputmode' => 'numeric', 'pattern' => '[0-9]*', 'autocomplete' => 'one-time-code', 'maxlength' => $length, 'aria-label' => $label, 'aria-describedby' => $id.'-status']) }}>
        </div>
        <span class="pd-lock-words" aria-hidden="true">{{ $label }}</span>
    </div>
    <span class="pd-sr-only" id="{{ $id }}-status" role="status"></span>
</div>
