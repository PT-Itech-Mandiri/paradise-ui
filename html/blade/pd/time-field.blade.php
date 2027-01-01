{{-- <x-pd.time-field name="unload" label="Unload from" value="08:30" zone="GMT+7" /> --}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'zone' => null, 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $error = $errors->getBag($bag)->first($key) ?: null;
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $more = array_filter([
        'id' => $id,
        'name' => $name,
        'type' => 'time',
        'value' => $model ? null : old($key, $value),
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ], fn ($v) => $v !== null);
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong>
    <div {{ $attributes->only(['class', 'style'])->class(['pd-input-group', 'pd-time']) }}>
        <span class="pd-input-group-addon"><x-pd.icon name="clock" /></span>
        <input {{ $attributes->except(['class', 'style'])->class('pd-input')->merge($more) }}>
        @if ($zone)<span class="pd-input-group-addon pd-time-zone">{{ $zone }}</span>@endif
    </div>
</x-pd.field>
