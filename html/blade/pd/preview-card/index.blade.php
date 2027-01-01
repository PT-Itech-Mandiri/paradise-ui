{{--
  A link that shows what is behind it to who rests the mouse on it. Put only spans in the card, so all of it can stand in a
  paragraph: <x-pd.preview-card id="flange" href="/flange">flange<x-slot:card><x-pd.preview-card.row title="Flange" /></x-slot:card></x-pd.preview-card>
--}}
@props(['id', 'card', 'side' => 'bottom'])
<a {{ $attributes->class('pd-preview-link') }} data-preview="{{ $id }}">{{ $slot }}</a>
<span class="pd-preview-card" id="{{ $id }}" popover="manual" data-align="center" @if ($side === 'top') data-side="top" @endif wire:ignore.self>{{ $card }}</span>
