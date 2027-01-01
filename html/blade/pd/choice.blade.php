{{-- A choice as a card, in <x-pd.fieldset cards>: <x-pd.choice name="transport" value="truck" title="By truck" icon="truck">Two days</x-pd.choice> --}}
@props(['name' => null, 'value', 'title', 'icon' => null, 'checked' => false])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $wrong = $name && $errors->has(str_replace(['[', ']'], ['.', ''], $name));
    $on = ! $model && (request()->hasSession() && session()->hasOldInput() ? (string) old($name) === (string) $value : $checked);
@endphp
<label class="pd-choice">
    @if ($icon)<x-pd.icon :name="$icon" />@endif
    <span class="pd-choice-text"><span class="pd-choice-title">{{ $title }}</span>{{ $slot }}</span>
    <input {{ $attributes->class('pd-radio')->merge(['type' => 'radio', 'name' => $name, 'value' => $value] + ($wrong ? ['aria-invalid' => 'true', 'aria-describedby' => Str::slug(str_replace(['[', ']', '.'], ['-', '', '-'], $name)).'-error'] : [])) }} @checked($on)>
</label>
