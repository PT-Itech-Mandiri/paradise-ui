{{-- Things one throws away by hand: one <x-pd.bin-item> for each. cell is the width and height of one. Sends pd:remove and pd:restore. --}}
@props(['label', 'cell' => [92, 92], 'empty' => null])
<div {{ $attributes->class('pd-bin') }} role="group" aria-label="{{ $label }}" @if ($empty !== null) data-empty="{{ $empty }}" @endif style="--w: {{ (int) $cell[0] }}px; --h: {{ (int) $cell[1] }}px">
    <ul class="pd-bin-things" aria-label="{{ $label }}">{{ $slot }}</ul>
</div>
