{{--
  <x-pd.select name="terms" label="Payment" placeholder="Choose one" :options="['30' => '30 days', '0' => ['label' => 'In advance', 'note' => '2% less']]" />
  Or write the <option> lines yourself in the slot.
--}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'options' => [], 'placeholder' => null, 'size' => 'default', 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $error = $errors->getBag($bag)->first($key) ?: null;
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $chosen = $model ? null : old($key, $value);
    $more = array_filter([
        'id' => $id,
        'name' => $name,
        'data-size' => $size === 'default' ? null : $size,
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ], fn ($v) => $v !== null);
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong>
    <select {{ $attributes->class('pd-select')->merge($more) }}>
        @if ($placeholder !== null)
            <option value="" disabled hidden @selected($chosen === null || $chosen === '')>{{ $placeholder }}</option>
        @endif
        @foreach ($options as $v => $o)
            @php $o = is_array($o) ? $o : ['label' => $o]; @endphp
            <option value="{{ $v }}" @selected($chosen !== null && (string) $v === (string) $chosen) @disabled($o['disabled'] ?? false) @isset($o['note']) data-note="{{ $o['note'] }}" @endisset>{{ $o['label'] }}</option>
        @endforeach
        {{ $slot }}
    </select>
</x-pd.field>
