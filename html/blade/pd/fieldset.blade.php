{{-- Several boxes that answer one question. name is that of the boxes, for their error. cards lays choices beside each other. --}}
@props(['legend', 'name' => null, 'bag' => 'default', 'wrong' => null, 'cards' => false])
@php
    $key = trim(str_replace(['[', ']'], ['.', ''], (string) $name), '.');
    $error = $key ? ($errors->getBag($bag)->first($key) ?: null) : null;
@endphp
<fieldset {{ $attributes->class('pd-field') }}>
    <legend class="pd-legend"><span>{{ $legend }}</span></legend>
    <div class="{{ $cards ? 'pd-choices' : 'pd-items' }}">{{ $slot }}</div>
    <p class="pd-error" id="{{ Str::slug(str_replace('.', '-', $key)) ?: null }}-error">{{ $error ?? $wrong }}</p>
</fieldset>
