{{--
  <x-pd.combobox name="port" label="Port" :options="['Bay of Test', 'Port Example']" />
  One choice is sent as its text. multiple makes chips and sends the values as port[]; options may then be value => label,
  or value => ['label' => …, 'note' => …, 'disabled' => true]. For a list from your server add server, change options as the
  person types (wire:model.live) and give status while there is nothing to show.
--}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'options' => [], 'placeholder' => null, 'multiple' => false, 'server' => false, 'status' => null, 'empty' => null, 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $error = $errors->getBag($bag)->first($key) ?: null;
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $chosen = $model ? null : old($key, $value);
    $list = array_is_list($options);
    $choices = [];
    foreach ($options as $v => $o) {
        $o = is_array($o) ? $o : ['label' => $o];
        $choices[] = ['value' => (string) ($list ? $o['label'] : $v), 'label' => (string) $o['label'], 'note' => $o['note'] ?? null, 'disabled' => $o['disabled'] ?? false];
    }
    $more = array_filter([
        'id' => $id,
        'name' => $multiple ? $name.(str_ends_with((string) $name, '[]') ? '' : '[]') : $name,
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ], fn ($v) => $v !== null);
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong>
    <div class="pd-combobox" @if ($server) data-filter="none" @endif @if ($status) data-status="{{ $status }}" @endif @if ($empty) data-empty="{{ $empty }}" @endif @if ($multiple && $placeholder) data-placeholder="{{ $placeholder }}" @endif>
        @if ($multiple)
            <select {{ $attributes->class('pd-input')->merge($more + ['multiple' => 'multiple']) }}>
                @foreach ($choices as $c)
                    <option value="{{ $c['value'] }}" @selected(in_array($c['value'], array_map('strval', (array) $chosen), true)) @disabled($c['disabled']) @if ($c['note']) data-note="{{ $c['note'] }}" @endif>{{ $c['label'] }}</option>
                @endforeach
            </select>
        @else
            <div class="pd-combo">
                <input {{ $attributes->merge($more + array_filter(['type' => 'text', 'list' => "$id-list", 'autocomplete' => 'off', 'placeholder' => $placeholder, 'value' => is_array($chosen) ? null : $chosen], fn ($v) => $v !== null)) }}>
                <button type="button" tabindex="-1" class="pd-combo-clear" aria-label="Clear"><x-pd.icon name="x" /></button>
                <button type="button" tabindex="-1" class="pd-combo-open" aria-label="Open the list"><x-pd.icon name="selector" /></button>
            </div>
            <datalist id="{{ $id }}-list">
                @foreach ($choices as $c)
                    <option value="{{ $c['label'] }}" @disabled($c['disabled']) @if ($c['note']) data-note="{{ $c['note'] }}" @endif></option>
                @endforeach
            </datalist>
        @endif
    </div>
</x-pd.field>
