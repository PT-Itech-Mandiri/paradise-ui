{{-- A steel pipe with its section, sizes and weight. The size is chosen in the card. --}}
@php
    // id => label, nominal size, schedule, outside diameter and wall in mm, pieces in the yard, room for pieces.
    $specs ??= [
        '8-s40' => ['8" S40', '8"', 'SCH 40', 219.1, 8.18, 148, 200],
        '10-s40' => ['10" S40', '10"', 'SCH 40', 273.0, 9.27, 92, 200],
        '12-s80' => ['12" S80', '12"', 'SCH 80', 323.9, 17.48, 64, 120],
        '16-s80' => ['16" S80', '16"', 'SCH 80', 406.4, 21.44, 24, 100],
    ];
    [, $nps, $schedule, $od, $wt, $stock, $room] = $specs['12-s80'];
    $od1 = number_format($od, 1);
    $wt2 = number_format($wt, 2);
    $kg = 0.0246615 * ($od - $wt) * $wt;
    $inner = max(22, 56 - ($wt / $od) * 56 * 2.4);
    $tone = $stock > 40 ? 'success' : 'warning';
@endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-style="lobby" data-accent="red">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Product sheets</title>
    <x-pd.head play />
    <link rel="stylesheet" href="{{ asset('paradise/screens/app.css') }}">
    <link rel="stylesheet" href="{{ asset('paradise/screens/pipe-spec-card.css') }}">
    <script src="{{ asset('paradise/screens/pipe-spec-card.js') }}" defer></script>
</head>
<body>
<main class="ps-page" data-c="screen">
    <h1 class="pd-sr-only">Product sheets</h1>
    <section class="pd-card ps-card" data-specs="{{ json_encode($specs) }}">
        {{-- The section of the pipe, as on a drawing. Its colours are those of a blueprint, the same in every style. --}}
        <svg class="ps-drawing" viewBox="0 0 320 180" role="img" aria-label="Cross section of {{ $nps }} {{ $schedule }} seamless steel pipe, outside diameter {{ $od }} mm, wall thickness {{ $wt }} mm">
            <defs>
                <pattern id="ps-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/></pattern>
                <pattern id="ps-hatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" stroke-opacity="0.42" stroke-width="1.4"/></pattern>
            </defs>
            <rect width="320" height="180" fill="url(#ps-grid)"/>
            <rect x="6" y="6" width="308" height="168" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
            <line x1="34" y1="96" x2="196" y2="96" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="8 4 2 4"/>
            <line x1="114" y1="30" x2="114" y2="164" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="8 4 2 4"/>
            <circle cx="114" cy="96" r="56" fill="url(#ps-hatch)" stroke="currentColor" stroke-width="2.2"/>
            <circle class="ps-bore" cx="114" cy="96" r="{{ round($inner, 2) }}" fill="#10202e" stroke="currentColor" stroke-width="1.8"/>
            <g stroke="#ff8a3c" fill="#ff8a3c" font-size="11" font-weight="700">
                <line x1="114" y1="40" x2="210" y2="40" stroke-width="1" stroke-opacity="0.7"/>
                <line x1="114" y1="152" x2="210" y2="152" stroke-width="1" stroke-opacity="0.7"/>
                <line x1="202" y1="40" x2="202" y2="152" stroke-width="1.5"/>
                <text class="ps-od" x="214" y="90" stroke="none">OD {{ $od1 }}</text>
                <text class="ps-wt" x="214" y="106" stroke="none" fill="#dcebff" opacity="0.85">WT {{ $wt2 }} mm</text>
                <line class="ps-wall" x1="{{ round(114 + $inner, 2) }}" y1="96" x2="170" y2="96" stroke-width="2.4"/>
                <text x="214" y="130" stroke="none" fill="#f5c400">BEVEL 37.5°</text>
            </g>
            <text x="16" y="22" fill="currentColor" opacity="0.82" font-size="10">ASME B36.10M · SMLS BE 6M</text>
        </svg>
        <header class="pd-card-header ps-head">
            <h2 class="pd-card-title ps-title">Seamless Line Pipe {{ $nps }} {{ $schedule }}</h2>
            <p class="pd-card-text ps-code">PIPE SA/A106-B API-5L-B B36.10 SMLS BE 6M {{ $od1 }}x{{ $wt2 }}MM ({{ $nps }} {{ $schedule }})</p>
            <div class="pd-card-action"><x-pd.badge :variant="$tone" dot class="ps-stock">{{ $stock }} in yard</x-pd.badge></div>
        </header>
        <div class="pd-card-body sc-col ps-body">
            <div class="ps-pick">
                <x-pd.badge variant="info" class="ps-kind"><x-pd.glyph :icon="['outline' => 'M11.5 -36.8L11.5 -36.8A14.5 23 -36 0 1 36.8 -26.7A14.5 23 -36 0 1 38.5 0.3L-13.1 38.0A14.5 23 -36 0 1 -38.4 27.9A14.5 23 -36 0 1 -40.2 0.7ZM31.9 -23.2L31.9 -23.2A8.5 16 -36 0 0 13.4 -26.9A8.5 16 -36 0 0 29.7 -4.5A8.5 16 -36 0 0 31.9 -23.2ZZ']" />Carbon steel seamless</x-pd.badge>
                <x-pd.segmented-control name="size" label="Nominal pipe size" value="12-s80" size="sm" :options="array_map(fn ($s) => $s[0], $specs)" />
            </div>
            <x-pd.description-list :columns="2" :items="[
                'Outside diameter' => $od1.' mm',
                'Wall thickness' => $wt2.' mm',
                'Mass per metre' => number_format($kg, 2, '.', '').' kg/m',
                '6 m joint mass' => number_format($kg * 6, 1, '.', '').' kg',
            ]" />
            <div class="ps-bay">
                <div class="ps-bay-line">
                    <span class="ps-bay-name"><x-pd.icon name="ruler-2" />Bay 2 stock allocation</span>
                    <span class="sc-num ps-pieces">{{ $stock }} / {{ $room }} pcs</span>
                </div>
                <x-pd.meter label="Stock level" :value="$stock" :max="$room" :tone="$tone" />
            </div>
        </div>
        <footer class="pd-card-footer ps-foot">
            <x-pd.button icon="plus" class="ps-add">Add to quotation</x-pd.button>
            <x-pd.button variant="outline" class="ps-cert"><x-pd.glyph :icon="['outline' => 'M43.3 -41.8L43.3 -41.8A3.6 3.6 0 0 1 47 -38.2L47 16.5A3.6 3.6 0 0 1 43.3 20.1L35.0 20.1A3.7 3.7 0 0 0 31.9 21.7L31.9 21.7A3.7 3.7 0 0 0 30.7 24.9L32.1 37.8A3.6 3.6 0 0 1 26.7 41.3L26.7 41.3A91.0 91.0 0 0 0 21.6 38.2L21.6 38.2A3.6 3.6 0 0 0 18.0 38.3L18.0 38.3A89.1 89.1 0 0 1 13.0 41.4L13.0 41.4A3.6 3.6 0 0 1 7.8 37.8L9.2 24.9A3.8 3.8 0 0 0 7.9 21.6L7.9 21.6A3.6 3.6 0 0 0 4.9 20.1L-43.4 20.1A3.6 3.6 0 0 1 -47 16.5L-47 -38.2A3.6 3.6 0 0 1 -43.4 -41.8ZM25 11.2L25 11.2L25 11.1L25 11.0L25 10.9L24.9 10.8L24.9 10.8A5 5 0 0 0 17.3 6.9A5 5 0 0 0 17.5 15.5A5 5 0 0 0 24.9 11.2ZM36.4 20.1L36.4 20.1A18.7 18.7 0 0 0 20.0 -7.6A18.7 18.7 0 0 0 3.5 20.1M-32 -26.8L-32 -26.8L32 -26.8M-32 -11.8L-32 -11.8L-7 -11.8M-32 3.1L-32 3.1L-12 3.1']" />Mill cert</x-pd.button>
        </footer>
    </section>
</main>
</body>
</html>
