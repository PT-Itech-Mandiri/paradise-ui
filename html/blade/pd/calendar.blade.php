{{--
  <x-pd.calendar name="day" value="2027-01-14" month="2027-01" :days-off="[0]" />
  mode is single, multiple or range. A range takes ['from' => …, 'to' => …] and is sent as name[from] and name[to]; several
  days are sent as name[]. Days are written as 2027-01-14.
--}}
@props(['name', 'value' => null, 'mode' => 'single', 'month' => null, 'min' => null, 'max' => null, 'disabled' => [], 'daysOff' => [], 'label' => 'Date'])
@php
    $chosen = $attributes->whereStartsWith('wire:model')->first() ? null : old(str_replace(['[', ']'], ['.', ''], $name), $value);
    $inputs = match ($mode) {
        'range' => [["{$name}[from]", $chosen['from'] ?? null, "$label, from"], ["{$name}[to]", $chosen['to'] ?? null, "$label, to"]],
        'multiple' => array_map(fn ($v) => ["{$name}[]", $v, $label], array_values((array) $chosen) ?: [null]),
        default => [[$name, is_array($chosen) ? null : $chosen, $label]],
    };
    $model = $attributes->whereStartsWith('wire:model');
@endphp
<div {{ $attributes->whereDoesntStartWith('wire:model')->class('pd-calendar')->merge(array_filter([
    'data-mode' => $mode === 'single' ? null : $mode,
    'data-name' => $mode === 'multiple' ? "{$name}[]" : null,
    'data-month' => $month,
    'data-min' => $min,
    'data-max' => $max,
    'data-disabled' => $disabled ? implode(',', $disabled) : null,
    'data-disabled-weekdays' => $daysOff ? implode(',', $daysOff) : null,
], fn ($v) => $v !== null)) }}>
    @foreach ($inputs as [$field, $day, $words])
        <input {{ $model }} class="pd-input" type="date" name="{{ $field }}" value="{{ $day }}" aria-label="{{ $words }}" @if ($min) min="{{ $min }}" @endif @if ($max) max="{{ $max }}" @endif>
    @endforeach
</div>
