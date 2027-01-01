{{-- A hand of cards, of which one may be chosen: radio buttons under one name, so it is sent with a form. --}}
@props(['label', 'cards', 'name' => null, 'value' => null, 'open' => true, 'ratio' => 5 / 7, 'size' => 168])
@php $name ??= trim(preg_replace('/[^a-z0-9]+/i', '-', $label), '-') ?: 'field'; @endphp
<div {{ $attributes->class('pd-fan')->merge(['role' => 'radiogroup', 'aria-label' => $label, 'data-ratio' => $ratio, 'data-size' => $size]) }} @if (! $open) data-gathered @endif>
    @foreach ($cards as $card)
        <label class="pd-fan-card" data-id="{{ $card['id'] }}" data-name="{{ $card['name'] }}" @if ($card['disabled'] ?? false) data-off @endif>
            <span class="pd-fan-face">{{ $card['face'] }}</span>
            <input type="radio" name="{{ $name }}" value="{{ $card['id'] }}" aria-label="{{ $card['name'] }}" @checked(old($name, $value) === $card['id']) @disabled($card['disabled'] ?? false)>
            <span class="pd-fan-chosen" aria-hidden="true"></span>
            <span class="pd-fan-at" aria-hidden="true"></span>
        </label>
    @endforeach
</div>
