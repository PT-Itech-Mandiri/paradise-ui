{{--
  <x-pd.color-picker name="colour" value="#1565c0" label="Label colour" :swatches="['#c62828' => 'Red']" />
  parts says what the script adds: any of area, brightness and hex. Without script it is the browser's own colour field.
--}}
@props(['name' => null, 'value' => '#3366cc', 'swatches' => [], 'label' => 'Colour', 'disabled' => false, 'parts' => 'area brightness hex'])
@php
    $model = $attributes->whereStartsWith('wire:model')->first();
    $name ??= $model;
    $hex = function ($text) {
        if (! preg_match('/^#?([\da-f]{3}|[\da-f]{6})$/iD', trim((string) $text), $m)) {
            return '#000000';
        }
        $raw = strtolower($m[1]);

        return '#'.(strlen($raw) === 3 ? preg_replace('/./', '$0$0', $raw) : $raw);
    };
    $chosen = $hex($model ? $value : old(str_replace(['[', ']'], ['.', ''], (string) $name), $value));
@endphp
<div {{ $attributes->whereDoesntStartWith('wire:model')->class('pd-color') }} role="group" aria-label="{{ $label }}" @if ($parts !== 'area brightness hex') data-parts="{{ $parts }}" @endif>
    <input {{ $attributes->whereStartsWith('wire:model') }} type="color" name="{{ $name }}" value="{{ $chosen }}" aria-label="{{ $label }}" @disabled($disabled)>
    @if ($swatches)
        <div class="pd-color-swatches" aria-label="Swatches">
            @foreach ($swatches as $colour => $title)
                @php
                    $colour = $hex($colour);
                    $n = hexdec(substr($colour, 1));
                    // Black or white, whichever is read on that colour.
                    $ink = ($n >> 16) * 0.299 + (($n >> 8) & 255) * 0.587 + ($n & 255) * 0.114 > 150 ? '#000' : '#fff';
                @endphp
                <button type="button" class="pd-swatch" data-color="{{ $colour }}" aria-label="{{ $title }}" title="{{ $title }}" @disabled($disabled) style="--pd-swatch:{{ $colour }};color:{{ $ink }}"><x-pd.icon name="check" /></button>
            @endforeach
        </div>
    @endif
</div>
