{{--
  A field with an icon, a unit or a button inside its line:
  <x-pd.input-group name="weight" label="Weight" inputmode="decimal"><x-slot:after>tons</x-slot:after></x-pd.input-group>
  Slots: before, after (words or an icon) and button. Other attributes go to the input.
--}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'type' => 'text', 'bag' => 'default', 'wrong' => null, 'before' => null, 'after' => null, 'button' => null])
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
    <div class="pd-input-group">
        @if ($before)<span class="pd-input-group-addon">{{ $before }}</span>@endif
        <input {{ $attributes->class('pd-input')->merge($more) }}>
        @if ($after)<span class="pd-input-group-addon">{{ $after }}</span>@endif
        {{ $button }}
    </div>
</x-pd.field>
