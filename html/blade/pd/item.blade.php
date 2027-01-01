{{-- What <x-pd.checkbox>, <x-pd.radio> and <x-pd.switch> share: the box, its words, help and error. --}}
@props(['kind' => 'checkbox', 'name' => null, 'label', 'value' => '1', 'checked' => false, 'help' => null, 'bag' => 'default', 'wrong' => null, 'all' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $all ? null : $model;
    $key = trim(str_replace(['[', ']'], ['.', ''], (string) $name), '.');
    $said = $key ? ($errors->getBag($bag)->first($key) ?: null) : null;
    // One of several: <x-pd.fieldset> says the error once, and they only point to it.
    $many = $kind === 'radio' || str_ends_with((string) $name, '[]') || ($kind === 'checkbox' && (string) $value !== '1');
    $error = $many ? null : $said;
    $group = Str::slug(str_replace('.', '-', $key));
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key).($kind === 'radio' || (string) $value !== '1' ? "-$value" : '')) ?: null);
    // After a form came back, only what was in it counts: a box that was not ticked is not in it at all.
    $on = match (true) {
        (bool) $model || (bool) $all => false,
        request()->hasSession() && session()->hasOldInput() => in_array((string) $value, array_map(strval(...), (array) old($key, [])), true),
        default => (bool) $checked,
    };
    $more = array_filter([
        'id' => $id,
        'name' => $name,
        'type' => $kind === 'radio' ? 'radio' : 'checkbox',
        'role' => $kind === 'switch' ? 'switch' : null,
        'value' => $value,
        'data-all' => $all,
        'aria-invalid' => $said ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $said ? ($many ? "$group-error" : "$id-error") : null])) ?: null,
    ], fn ($v) => $v !== null);
@endphp
@if ($error || $wrong)<div class="pd-field">@endif
<div class="pd-item">
    <input {{ $attributes->class("pd-$kind")->merge($more) }} @checked($on)>
    <label class="pd-label" for="{{ $id }}">{{ $label }}</label>
    @if ($help)<p class="pd-help" id="{{ $id }}-help">{{ $help }}</p>@endif
</div>
@if ($error || $wrong)<p class="pd-error" id="{{ $id }}-error">{{ $error ?? $wrong }}</p></div>@endif
