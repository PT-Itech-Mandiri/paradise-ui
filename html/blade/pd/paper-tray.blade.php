{{-- An in-tray for files, sent with a form under its name, as name[] when more than one fits. --}}
@props(['label', 'hint' => 'Drop files here, or click', 'name' => null, 'accept' => null, 'max' => 10, 'disabled' => false])
@php $name ??= trim(preg_replace('/[^a-z0-9]+/i', '-', $label), '-') ?: 'field'; @endphp
<div {{ $attributes->class('pd-intray pd-housing')->merge(['data-max' => $max]) }} @if ($disabled) data-disabled @endif>
    <div class="pd-intray-drop">
        <span class="pd-intray-back pd-plate" aria-hidden="true"></span>
        <span class="pd-intray-slot pd-slot" aria-hidden="true"></span>
        <span class="pd-intray-sheets" aria-hidden="true"></span>
        <span class="pd-intray-front" aria-hidden="true">
            <span class="pd-intray-grip"></span>
            <span class="pd-intray-words"><b>{{ $label }}</b><span class="pd-intray-meta">{{ $hint }}</span></span>
        </span>
        <input type="file" name="{{ $max > 1 ? $name . '[]' : $name }}" aria-label="{{ $label }}. {{ $hint }}" @if ($max > 1) multiple @endif @if ($accept) accept="{{ $accept }}" @endif @disabled($disabled)>
        <span class="pd-intray-ring" aria-hidden="true"></span>
    </div>
    <div class="pd-intray-list">
        <p class="pd-intray-none">Nothing in it yet</p>
        <ul aria-label="In {{ $label }}" hidden></ul>
    </div>
    <span role="status" class="pd-sr-only"></span>
</div>
