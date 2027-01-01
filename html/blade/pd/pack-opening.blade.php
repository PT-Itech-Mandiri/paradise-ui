{{-- Packs that are torn open: one <x-pd.pack> for each, and the back of every card in the back slot. finish is the word on the button after the last pack. --}}
@props(['back', 'finish' => null, 'height' => 580, 'ratio' => 5 / 7, 'pick' => false, 'rarities' => null])
<div {{ $attributes->class('pd-packs') }} @if ($finish !== null) data-finish="{{ $finish }}" @endif data-height="{{ (int) $height }}" data-ratio="{{ (float) $ratio }}" @if ($pick) data-pick @endif @if ($rarities !== null) data-rarities="{{ json_encode($rarities, JSON_INVALID_UTF8_SUBSTITUTE) }}" @endif>
    {{ $slot }}
    <div class="pd-pack-back">{{ $back }}</div>
</div>
