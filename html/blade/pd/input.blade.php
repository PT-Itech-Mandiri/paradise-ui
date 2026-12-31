{{--
  <x-pd.input name="mail" type="email" label="Mail" help="Invoices go here" />
  It takes the old value and the error of its name. With wire:model the value comes from Livewire.
--}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'type' => 'text', 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $error = $errors->getBag($bag)->first($key) ?: null;
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $keep = ! $model && ! in_array($type, ['password', 'file'], true);
    $more = array_filter([
        'id' => $id,
        'name' => $name,
        'type' => $type,
        'value' => $keep ? old($key, $value) : null,
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ], fn ($v) => $v !== null);
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong>
    <input {{ $attributes->class('pd-input')->merge($more) }}>
</x-pd.field>
