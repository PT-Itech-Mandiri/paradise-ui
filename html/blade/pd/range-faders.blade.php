{{--
  From and to, as two range inputs in one slot. A name is sent as name[] twice.
  With wire:model on a pair, each input takes one end: weight.0 and weight.1.
--}}
@props(['label', 'value' => null, 'min' => 0, 'max' => 100, 'step' => 1, 'counts' => [], 'format' => '{n}', 'names' => ['From', 'To'], 'tone' => 'navy', 'name' => null, 'disabled' => false, 'id' => null])
@php
    $key = str_replace(['[', ']'], '', (string) $name);
    $value = array_values(($name ? old($key, $value) : $value) ?? [$min, $max]);
    $id ??= 'faders-'.trim(preg_replace('/[^a-z0-9]+/i', '-', $name ?? $label), '-');
    $share = fn ($v) => round(($v - $min) / (($max - $min) ?: 1), 4);
    $read = fn ($v) => str_replace('{n}', rtrim(rtrim(number_format((float) $v, 6), '0'), '.'), $format);
    $most = max([1, ...$counts]);
    $steps = (int) round(($max - $min) / $step);
    $model = $attributes->whereStartsWith('wire:model');
    $inner = $attributes->whereDoesntStartWith('wire:model');
@endphp
<div class="pd-faders pd-housing" data-format="{{ $format }}">
    <div class="pd-faders-head">
        <span id="{{ $id }}-l">{{ $label }}</span>
        <span class="pd-faders-out" aria-hidden="true">{{ $read($value[0]) }} to {{ $read($value[1]) }}</span>
    </div>
    <div class="pd-faders-plate pd-plate" role="group" aria-labelledby="{{ $id }}-l">
        @if ($counts)
            <span class="pd-faders-counts" aria-hidden="true">
                @foreach (array_values($counts) as $i => $count)
                    <span style="--pd-h: {{ round(max(4, $count / $most * 100), 2) }}%" @if ($min + $i * $step >= $value[0] && $min + $i * $step <= $value[1]) data-in @endif></span>
                @endforeach
            </span>
        @endif
        <div class="pd-faders-control">
            <span class="pd-faders-slot pd-slot" aria-hidden="true"></span>
            <span class="pd-faders-rail" aria-hidden="true"><span class="pd-faders-band" data-tone="{{ $tone }}" style="--pd-lo: {{ $share($value[0]) }}; --pd-hi: {{ $share($value[1]) }}"></span></span>
            @foreach ([0, 1] as $i)
                <input {{ $inner->merge(['type' => 'range', 'name' => $name === null ? null : (str_ends_with($name, '[]') ? $name : $name.'[]'), 'min' => $min, 'max' => $max, 'step' => $step, 'value' => $value[$i], 'aria-label' => $label.', '.mb_strtolower($names[$i]), 'aria-valuetext' => $read($value[$i])]) }} @foreach ($model->getAttributes() as $wire => $path) {{ $wire }}="{{ $path }}.{{ $i }}" @endforeach @disabled($disabled)>
            @endforeach
            @foreach ([0, 1] as $i)
                <span class="pd-faders-run" data-end="{{ $i }}" aria-hidden="true" style="--pd-at: {{ $share($value[$i]) }}"><span class="pd-cap pd-paint" data-tone="{{ $tone }}"><i></i><i></i><i></i></span></span>
            @endforeach
        </div>
        @if ($steps <= 24)
            <span class="pd-faders-ticks" aria-hidden="true">@for ($i = 0; $i <= $steps; $i++)<span></span>@endfor</span>
        @endif
    </div>
</div>
