{{-- A deck one decides on, card by card. The slot is what is there at the end: data-pd-count="right", "left" or "all" is filled in. --}}
@props(['label', 'cards', 'left' => 'Pass', 'right' => 'Keep', 'name' => null, 'ratio' => 5 / 7, 'size' => 248, 'undo' => 'Take the last one back'])
<div {{ $attributes->class('pd-deck')->merge(['role' => 'group', 'aria-label' => $label, 'data-left' => $left, 'data-right' => $right, 'data-name' => $name, 'data-ratio' => $ratio, 'data-size' => $size]) }}>
    <div class="pd-deck-room">
        <div class="pd-deck-pile">
            <div class="pd-deck-end">{{ $slot->isEmpty() ? 'All decided' : $slot }}</div>
            @foreach ($cards as $card)
                <div class="pd-deck-card" data-id="{{ $card['id'] }}" data-name="{{ $card['name'] }}" style="z-index:{{ 20 - $loop->index }}">
                    <span class="pd-card-face">{{ $card['face'] }}</span>
                    <span class="pd-deck-mark" data-side="right" aria-hidden="true">{{ $right }}</span>
                    <span class="pd-deck-mark" data-side="left" aria-hidden="true">{{ $left }}</span>
                </div>
            @endforeach
        </div>
    </div>
    <div class="pd-deck-bar">
        <button type="button" class="pd-button" data-variant="outline"><span class="pd-icon" data-icon="x" aria-hidden="true"></span>{{ $left }}</button>
        <button type="button" class="pd-button" data-variant="ghost" data-size="icon" aria-label="{{ $undo }}"><span class="pd-icon" data-icon="arrow-back-up" aria-hidden="true"></span></button>
        <button type="button" class="pd-button"><span class="pd-icon" data-icon="check" aria-hidden="true"></span>{{ $right }}</button>
    </div>
    <p class="pd-deck-said" aria-live="polite">{{ count($cards) ? '1 of ' . count($cards) : 'All decided' }}</p>
</div>
