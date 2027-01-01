{{-- What is taken to move a line, a card, a tile or a row. --}}
@props(['label', 'disabled' => false])
<button {{ $attributes->class('pd-grip') }} type="button" aria-label="Move {{ $label }}" @disabled($disabled)><x-pd.icon name="grip-vertical" /></button>
