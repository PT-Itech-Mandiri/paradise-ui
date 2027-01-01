{{-- <x-pd.textarea name="remarks" label="Remarks" />. It grows with what is typed, and takes the old value and the error of its name. --}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'rows' => 3, 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $error = $errors->getBag($bag)->first($key) ?: null;
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $more = array_filter([
        'id' => $id,
        'name' => $name,
        'rows' => $rows,
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ], fn ($v) => $v !== null);
    $text = (string) ($model ? '' : old($key, $value));
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong>
    {{-- A browser leaves out the first line break after the tag, so one that was typed needs another before it. --}}
    <textarea {{ $attributes->class('pd-textarea')->merge($more) }}>{{ str_starts_with($text, "\n") ? "\n".$text : $text }}</textarea>
</x-pd.field>
