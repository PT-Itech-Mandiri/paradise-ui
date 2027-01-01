@php
    /** A drawing of hills, so the example needs no files. */
    $picture = static fn (string $sky, string $hill) => 'data:image/svg+xml,'.rawurlencode("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'><rect width='640' height='360' fill='$sky'/><circle cx='480' cy='100' r='46' fill='#f2c14e'/><path d='M0 300 180 150 330 270 460 190 640 310V360H0Z' fill='$hill'/></svg>");
    $slides = [
        ['src' => $picture('#9ec5e8', '#3f6b4f'), 'alt' => 'green hills at noon'],
        ['src' => $picture('#f0b08a', '#6b4a6e'), 'alt' => 'violet hills at dusk'],
        ['src' => $picture('#2f3b63', '#17223b'), 'alt' => 'dark hills at night'],
        ['src' => $picture('#c9dfe3', '#5b7c8d'), 'alt' => 'blue hills in the morning'],
    ];
@endphp
<x-pd.carousel label="Hills through the day" :$slides loop :autoplay="5000" thumbnails style="max-width: 28rem" />
