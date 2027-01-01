{{--
  <x-pd.date-picker name="deliver" label="Deliver on" value="2027-01-14" />
  <x-pd.date-picker name="orders" label="Orders between" range />  sends orders[from] and orders[to]
  Without script it is the browser's own date field. With wire:model on a range, give the property from and to.
--}}
@props(['name' => null, 'label' => null, 'help' => null, 'optional' => false, 'reserve' => false, 'value' => null, 'placeholder' => null, 'range' => false, 'presets' => [7, 30, 90], 'min' => null, 'max' => null, 'daysOff' => [], 'bag' => 'default', 'wrong' => null])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $error = $errors->getBag($bag)->first($key) ?: ($range ? ($errors->getBag($bag)->first("$key.*") ?: null) : null);
    $id = $attributes->get('id') ?? (Str::slug(str_replace('.', '-', $key)) ?: null);
    $chosen = $model ? null : old($key, $value);
    $tied = array_filter([
        'aria-invalid' => $error ? 'true' : null,
        'aria-describedby' => implode(' ', array_filter([$help ? "$id-help" : null, $error ? "$id-error" : null])) ?: null,
    ]);
    $more = array_filter(['min' => $min, 'max' => $max], fn ($v) => $v !== null);
@endphp
<x-pd.field :$id :$label :$help :$error :$optional :$reserve :$wrong>
    <div class="pd-date" @if ($range) data-range data-presets="{{ implode(',', $presets) }}" @endif @if ($placeholder) data-placeholder="{{ $placeholder }}" @endif @if ($daysOff) data-disabled-weekdays="{{ implode(',', $daysOff) }}" @endif>
        @if ($range)
            @foreach (['from', 'to'] as $end)
                <input @if ($end === 'from' && $id) id="{{ $id }}" @endif @if ($model) wire:model="{{ $model }}.{{ $end }}" @endif class="pd-input" type="date" name="{{ $name }}[{{ $end }}]" value="{{ $chosen[$end] ?? '' }}" aria-label="{{ $label ?? 'Dates' }}, {{ $end }}" @if ($min) min="{{ $min }}" @endif @if ($max) max="{{ $max }}" @endif @if ($end === 'from' && $error) aria-invalid="true" aria-describedby="{{ $id }}-error" @endif>
                    'id' => $end === 'from' ? $id : null,
                    'wire:model' => $model ? "$model.$end" : null,
                ])) }} class="pd-input" type="date" name="{{ $name }}[{{ $end }}]" value="{{ $chosen[$end] ?? '' }}" aria-label="{{ $label ?? 'Dates' }}, {{ $end }}">
            @endforeach
        @else
            <input {{ $attributes->class('pd-input')->merge($more + $tied + ['id' => $id]) }} type="date" name="{{ $name }}" value="{{ $chosen }}" @if (! $label) aria-label="{{ $placeholder ?? 'Date' }}" @endif>
        @endif
    </div>
</x-pd.field>
