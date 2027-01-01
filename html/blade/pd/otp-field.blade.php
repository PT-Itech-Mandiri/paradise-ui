{{--
  The code from a message: <x-pd.otp-field name="code" label="Code" :split="3" wire:model="code" />
  type is numeric, alphanumeric, alpha or text. The script makes the boxes; the input here holds the code and is sent.
  Other attributes go to the input; class and style go to the field.
--}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'length' => 6, 'split' => null, 'type' => 'numeric', 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $error = $errors->getBag($bag)->first($key) ?: null;
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $outer = $attributes->only(['class', 'style']);
    $inner = $attributes->except(['class', 'style']);
    $more = array_filter([
        'id' => $id,
        'name' => $name,
        'inputmode' => $type === 'numeric' ? 'numeric' : 'text',
        'autocomplete' => 'one-time-code',
        'maxlength' => $length,
        'value' => $model ? null : old($key, $value),
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ], fn ($v) => $v !== null);
    $bare = $label === null && $help === null && $error === null;
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong :attributes="$bare ? new \Illuminate\View\ComponentAttributeBag : $outer">
    <div {{ ($bare ? $outer : new \Illuminate\View\ComponentAttributeBag)->class('pd-otp') }} @if ($split) data-split="{{ $split }}" @endif @if ($type !== 'numeric') data-type="{{ $type }}" @endif>
        <div class="pd-otp-boxes" wire:ignore></div>
        <input {{ $inner->class('pd-input pd-otp-value')->merge($more) }}>
    </div>
</x-pd.field>
