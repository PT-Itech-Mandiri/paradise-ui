{{--
  <x-pd.autocomplete name="subject" label="Subject" :suggestions="['Pipe', 'Flanges']" on-click />
  What is typed counts, the list only suggests. on-click opens it as soon as the field is pressed.
--}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'suggestions' => [], 'placeholder' => null, 'onClick' => false, 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $error = $errors->getBag($bag)->first($key) ?: null;
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $more = array_filter([
        'id' => $id,
        'name' => $name,
        'type' => 'text',
        'list' => "$id-list",
        'autocomplete' => 'off',
        'placeholder' => $placeholder,
        'value' => $model ? null : old($key, $value),
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ], fn ($v) => $v !== null);
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong>
    <div class="pd-autocomplete" @if ($onClick) data-on-click @endif>
        <div class="pd-combo">
            <input {{ $attributes->merge($more) }}>
            <button type="button" tabindex="-1" class="pd-combo-clear" aria-label="Clear"><x-pd.icon name="x" /></button>
        </div>
        <datalist id="{{ $id }}-list">
            @foreach ($suggestions as $s)
                @php $s = is_array($s) ? $s : ['label' => $s]; @endphp
                <option value="{{ $s['label'] }}" @disabled($s['disabled'] ?? false) @isset($s['note']) data-note="{{ $s['note'] }}" @endisset></option>
            @endforeach
        </datalist>
    </div>
</x-pd.field>
