{{-- A pile of cards to leaf through. --}}
@props(['label', 'cards', 'index' => 0, 'ratio' => 5 / 7, 'size' => 248, 'before' => 'Card before', 'next' => 'Next card'])
@php
    $n = count($cards);
    $at = $n ? (($index % $n) + $n) % $n : 0;
    $top = $cards[$at] ?? null;
@endphp
<div {{ $attributes->class('pd-card-stack')->merge(['role' => 'group', 'aria-roledescription' => 'pile of cards', 'aria-label' => $label, 'data-ratio' => $ratio, 'data-size' => $size, 'data-index' => $index]) }}>
    <div class="pd-card-stack-room">
        <div class="pd-card-stack-pile">
            @foreach ($cards as $card)
                <div class="pd-card-stack-card" data-id="{{ $card['id'] }}" data-name="{{ $card['name'] }}"><span class="pd-card-face">{{ $card['face'] }}</span></div>
            @endforeach
        </div>
    </div>
    <div class="pd-card-stack-bar">
        <button type="button" class="pd-button" data-variant="outline" data-size="icon" aria-label="{{ $before }}"><span class="pd-icon" data-icon="chevron-left" aria-hidden="true"></span></button>
        <p aria-live="polite">
            <span class="pd-card-stack-name">{{ $top['name'] ?? '' }}</span>
            <span class="pd-card-stack-count">{{ $top ? ($at + 1) . " of $n" : 'No cards' }}</span>
        </p>
        <button type="button" class="pd-button" data-variant="outline" data-size="icon" aria-label="{{ $next }}"><span class="pd-icon" data-icon="chevron-right" aria-hidden="true"></span></button>
    </div>
</div>
