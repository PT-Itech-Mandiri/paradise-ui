{{--
  A number with steps: <x-pd.number-field name="pieces" label="Pieces" :min="1" :max="99" wire:model="pieces" />
  It takes the old value and the error of its name. unit stands behind the number. Other attributes go to the input;
  class and style go to the field.
--}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'min' => null, 'max' => null, 'step' => null, 'unit' => null, 'bag' => 'default', 'wrong' => null, 'decrease' => 'Decrease', 'increase' => 'Increase'])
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
        'type' => 'number',
        'inputmode' => 'decimal',
        'value' => $model ? null : old($key, $value),
        'min' => $min,
        'max' => $max,
        'step' => $step,
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ], fn ($v) => $v !== null);
    $bare = $label === null && $help === null && $error === null;
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong :attributes="$bare ? new \Illuminate\View\ComponentAttributeBag : $outer">
    <div {{ ($bare ? $outer : new \Illuminate\View\ComponentAttributeBag)->class('pd-number-field') }}>
        <button type="button" class="pd-number-step" data-step="-1" tabindex="-1" aria-label="{{ $decrease }}"><x-pd.icon name="minus" /></button>
        <input {{ $inner->class('pd-number-input')->merge($more) }}>
        @if ($unit)<span class="pd-number-unit" aria-hidden="true">{{ $unit }}</span>@endif
        <button type="button" class="pd-number-step" data-step="1" tabindex="-1" aria-label="{{ $increase }}"><x-pd.icon name="plus" /></button>
    </div>
</x-pd.field>
