{{-- A medal that drops on its ribbon. The slot is what is struck on it: a picture or a number on a square. --}}
@props(['name', 'note' => null, 'metal' => 'gold', 'ribbon' => ['var(--primary)', 'color-mix(in oklab,var(--primary) 55%,#1b1622)'], 'size' => 148, 'confetti' => false])
@php
    // Flat inks: the rim, the field, the line between them and the edge one sees from the side.
    [$rim, $field, $line, $edge] = match ($metal) {
        'silver' => ['#AEB4BC', '#CDD2D8', '#767E89', '#5E6570'],
        'bronze' => ['#B8703E', '#D4915C', '#81461F', '#683818'],
        default => ['#DFA02B', '#F0C04F', '#A86F14', '#8A5910'],
    };
    $teeth = '';
    for ($i = 0; $i < 48; $i++) {
        $a = $i / 48 * M_PI * 2;
        $r = $i % 2 ? 49.4 : 46.6;
        $teeth .= ($i ? 'L' : 'M') . number_format(sin($a) * $r, 2, '.', '') . ' ' . number_format(-cos($a) * $r, 2, '.', '');
    }
    $teeth .= 'Z';
    $long = (int) round($size * 1.15);
@endphp
<figure {{ $attributes->class('pd-medal')->merge(['data-metal' => $metal, 'data-size' => $size]) }} @if ($confetti) data-confetti @endif>
    <div class="pd-medal-hang" style="width:{{ $size }}px;height:{{ $long + $size * 0.94 }}px">
        <div class="pd-medal-band">
            <svg viewBox="-50 0 100 115" aria-hidden="true" style="height:{{ $long }}px;width:{{ $size }}px">
                <path d="M-48.200-62H-20.700L9 104H-9Z" fill="{{ $ribbon[1] }}"></path>
                <path d="M-43-62h3.600L1.500 104h-3Z" fill="{{ $ribbon[0] }}" opacity="0.55"></path>
                <path d="M48.200-62H20.700L-9 104H9Z" fill="{{ $ribbon[0] }}"></path>
                <path d="M43-62h-3.600L-1.500 104h3Z" fill="{{ $ribbon[1] }}" opacity="0.7"></path>
            </svg>
            <div class="pd-medal-disc" style="top:{{ $long - $size * 0.13 }}px;width:{{ $size }}px;height:{{ $size }}px">
                <svg viewBox="-54 -56 108 112" aria-hidden="true">
                    <circle cy="-48" r="6.500" fill="none" stroke="{{ $line }}" stroke-width="3.500"></circle>
                    <path d="{{ $teeth }}" fill="{{ $edge }}" transform="translate(0 3.200)"></path>
                    <path d="{{ $teeth }}" fill="{{ $rim }}"></path>
                    <circle r="38.500" fill="{{ $line }}"></circle>
                    <circle r="37" cy="0.900" fill="{{ $field }}"></circle>
                    <circle r="33" fill="none" stroke="{{ $line }}" stroke-width="1" stroke-dasharray="1 3.300"></circle>
                </svg>
                <div class="pd-medal-mark" style="color:{{ $edge }}">{{ $slot }}</div>
            </div>
        </div>
    </div>
    <figcaption>
        <span class="pd-medal-name">{{ $name }}</span>
        @if ($note)<span class="pd-medal-note">{{ $note }}</span>@endif
    </figcaption>
</figure>
