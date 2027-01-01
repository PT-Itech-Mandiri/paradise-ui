{{--
  One thumb, or two when value is a pair: <x-pd.slider label="Weight in tons" name="weight" :value="[4, 18]" :max="30" />
  Two are sent as weight[]. With wire:model on a pair, each thumb takes one end: weight.0 and weight.1.
  Other attributes go to the inputs; class and style go to the slider.
--}}
@props(['label', 'name' => null, 'value' => null, 'min' => 0, 'max' => 100, 'step' => 1, 'showValue' => true, 'thumbLabels' => ['Least', 'Most'], 'id' => null])
@php
    $model = $attributes->whereStartsWith('wire:model');
    $key = str_replace(['[', ']'], ['.', ''], (string) $name);
    $value = $name ? old($key, $value ?? $min) : ($value ?? $min);
    $range = is_array($value);
    $values = array_values((array) $value);
    $id ??= Str::slug($name ?: $label) ?: 'slider';
    $span = ($max - $min) ?: 1;
    $at = array_map(fn ($v) => max(0, min(1, ($v - $min) / $span)), $values);
    $text = implode(' – ', $values);
    $inner = $attributes->except(['class', 'style'])->whereDoesntStartWith('wire:model');
@endphp
<div {{ $attributes->only(['class', 'style'])->class('pd-slider') }} @if ($range) role="group" aria-labelledby="{{ $id }}-label" @endif style="--pd-lo: {{ $range ? $at[0] : 0 }}; --pd-hi: {{ end($at) }}">
    <label @class(['pd-slider-label', 'pd-sr-only' => ! $showValue]) id="{{ $id }}-label" for="{{ $id }}">{{ $label }}</label>
    @if ($showValue)<output class="pd-slider-value" for="{{ $id }}">{{ $text }}</output>@endif
    <div class="pd-slider-control">
        @foreach ($values as $i => $v)
            <input {{ $inner->class('pd-slider-input')->merge(array_filter([
                'id' => $i ? null : $id,
                'name' => $name ? ($range && ! str_ends_with($name, '[]') ? $name.'[]' : $name) : null,
                'type' => 'range',
                'min' => $min,
                'max' => $max,
                'step' => $step,
                'value' => $v,
                'aria-label' => $range ? $thumbLabels[$i] : null,
            ], fn ($x) => $x !== null)) }} @foreach ($model->getAttributes() as $wire => $path) {{ $wire }}="{{ $range ? $path.'.'.$i : $path }}" @endforeach>
        @endforeach
    </div>
</div>
