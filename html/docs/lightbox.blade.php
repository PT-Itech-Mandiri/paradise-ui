@php
    /** Drawings with thin lines, worth a closer look. */
    $picture = static fn (string $ground, int $rings) => 'data:image/svg+xml,'.rawurlencode(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'><rect width='800' height='500' fill='$ground'/>"
        .implode('', array_map(static fn (int $i) => "<circle cx='400' cy='250' r='".$i * 20 ."' fill='none' stroke='#f4efe6' stroke-width='2'/>", range(1, $rings)))
        .'</svg>',
    );
    $items = [
        ['src' => $picture('#2f5d8a', 11), 'alt' => 'eleven rings', 'caption' => 'Double click or pinch to zoom.'],
        ['src' => $picture('#6b4a6e', 7), 'alt' => 'seven rings', 'caption' => 'The arrow keys go on.'],
        ['src' => $picture('#3f6b4f', 4), 'alt' => 'four rings', 'name' => 'four-rings.svg'],
    ];
@endphp
<div class="pd-actions">
  <x-pd.button commandfor="rings" command="show-modal" data-pd-lightbox="rings">Open the drawings</x-pd.button>
  <x-pd.button variant="outline" commandfor="rings" command="show-modal" data-pd-lightbox="rings" data-index="2">Open the last one</x-pd.button>
</div>
<x-pd.lightbox id="rings" label="Drawings of rings" :$items loop />
