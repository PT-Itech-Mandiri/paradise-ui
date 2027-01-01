{{-- Files, dropped or chosen. The form needs enctype="multipart/form-data"; wire:model works as it is. max is in bytes, and the server has to check it too. --}}
@props(['name' => null, 'label' => null, 'title' => 'Drop files here, or choose them', 'note' => null, 'max' => null, 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = trim(str_replace(['[', ']'], ['.', ''], (string) $name), '.');
    $error = $errors->getBag($bag)->first($key) ?: ($errors->getBag($bag)->first("$key.*") ?: null);
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $more = array_filter([
        'id' => $id,
        'name' => $name,
        'type' => 'file',
        'data-max-size' => $max,
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => $error ? "$id-error" : null,
    ], fn ($v) => $v !== null);
@endphp
<div class="pd-field">
    @if ($label)<label class="pd-label" for="{{ $id }}">{{ $label }}</label>@endif
    <label class="pd-file">
        <input {{ $attributes->merge($more) }}>
        <span class="pd-icon" aria-hidden="true"></span>
        <span class="pd-file-title" wire:ignore>{{ $title }}</span>
        @if ($note)<span class="pd-file-note">{{ $note }}</span>@endif
    </label>
    <p class="pd-error" id="{{ $id }}-error">{{ $error ?? $wrong }}</p>
</div>
