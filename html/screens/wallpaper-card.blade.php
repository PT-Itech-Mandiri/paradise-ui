{{-- A wallpaper of the brand: choose a pair of colours and a screen, copy its recipe or save it. --}}
@php
    // The art of the wallpaper: id => name, ground, accent, shape, what is on it.
    $pairs ??= [
        'navyYellow' => ['Navy & Yellow', '#22426F', '#F5C400', '#2E568D', '#FFFFFF'],
        'creamRed' => ['Cream & Red', '#F3E9D6', '#D8141C', '#E6D7BC', '#15181E'],
        'tealPaper' => ['Teal & Paper', '#1F6F6C', '#FBF6EC', '#288480', '#FFFFFF'],
        'inkOrange' => ['Ink & Orange', '#15181E', '#F26A14', '#242A35', '#F7F3EA'],
    ];
    $tiles = ['M0 0h40v40A40 40 0 0 1 0 0z', 'M40 40a40 40 0 0 1 40-40v40z', 'M80 0h40a40 40 0 0 1-40 40z', 'M0 40h40v40a40 40 0 0 1-40-40z', 'M80 40h40v40H80z', 'M40 80h40a40 40 0 0 1-40 40z', 'M0 120a40 40 0 0 1 40-40v40z', 'M80 80a40 40 0 0 1 40 40H80z'];
    $vars = fn (array $p) => "--wp-ground:$p[1];--wp-accent:$p[2];--wp-shape:$p[3];--wp-on:$p[4]";
    $pair = reset($pairs);
    $first = key($pairs);
@endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-style="lobby" data-accent="red">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Pictures</title>
    <x-pd.head play />
    <link rel="stylesheet" href="{{ asset('paradise/screens/app.css') }}">
    <link rel="stylesheet" href="{{ asset('paradise/screens/wallpaper-card.css') }}">
    <script src="{{ asset('paradise/screens/wallpaper-card.js') }}" defer></script>
</head>
<body>
<main class="wp-page" data-c="screen">
    <h1 class="pd-sr-only">Pictures</h1>
    <section class="pd-card wp-card">
        <div class="wp-hero" style="{{ $vars($pair) }}" data-format="desktop">
            <svg class="wp-motif" aria-hidden="true" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice">
                <circle cx="54" cy="48" r="36" fill="var(--wp-shape)"/><circle cx="54" cy="48" r="16" fill="var(--wp-ground)"/>
                <rect x="128" y="24" width="110" height="24" rx="12" fill="var(--wp-shape)"/><rect x="164" y="12" width="16" height="48" rx="4" fill="var(--wp-accent)" opacity="0.92"/>
                <circle cx="298" cy="54" r="28" fill="var(--wp-accent)" opacity="0.22"/><path d="M24 146h92a24 24 0 0 0 24-24V96" fill="none" stroke="var(--wp-shape)" stroke-width="18" stroke-linecap="round"/>
                <circle cx="204" cy="148" r="14" fill="var(--wp-accent)"/>
            </svg>
            <div class="wp-words">
                <span class="wp-size"><x-pd.icon name="photo" /><span class="wp-pixels">3440 × 1440</span><span class="wp-kind">· PNG</span></span>
                <p class="wp-name">Lobby Mosaic</p>
                <p class="wp-pair">{{ $pair[0] }}</p>
            </div>
            <div class="wp-screen">
                <span class="wp-device">
                    <span class="wp-glass">
                        @foreach ([['wp-wide', '0 0 120 72', 9], ['wp-tall', '20 0 60 120', 7]] as [$class, $box, $dot])
                            <svg class="{{ $class }}" aria-hidden="true" viewBox="{{ $box }}" preserveAspectRatio="xMidYMid slice">
                                <path d="M0 0h120v120H0z" fill="var(--wp-ground)"/>
                                @foreach ($tiles as $i => $d)
                                    <path d="{{ $d }}" fill="var({{ $i % 3 === 1 ? '--wp-accent' : '--wp-shape' }})"/>
                                @endforeach
                                <circle cx="60" cy="60" r="{{ $dot }}" fill="var(--wp-on)"/>
                            </svg>
                        @endforeach
                        <x-pd.icon name="player-play-filled" class="wp-play" />
                    </span>
                    <span class="wp-neck"></span>
                    <span class="wp-foot"></span>
                </span>
            </div>
        </div>
        <header class="pd-card-header wp-head">
            <h2 class="pd-card-title">Brand Wallpaper Kit</h2>
            <p class="pd-card-text">Pick a brand colour pair and screen shape, then save a crisp still or loop.</p>
            <div class="pd-card-action"><x-pd.badge variant="outline">8 s seamless loop</x-pd.badge></div>
        </header>
        <div class="pd-card-body sc-col wp-body">
            <div class="wp-pick">
                <div class="wp-swatches" role="radiogroup" aria-label="Wallpaper colour pair">
                    @foreach ($pairs as $id => $p)
                        <input type="radio" class="wp-swatch" name="pair" value="{{ $id }}" aria-label="{{ $p[0] }}" data-vars="{{ $vars($p) }}" style="{{ $vars($p) }}" @checked($id === $first)>
                    @endforeach
                </div>
                <x-pd.segmented-control name="format" label="Wallpaper format" value="desktop" size="sm" :options="['desktop' => 'Desktop', 'phone' => 'Phone', 'live' => 'Live 8s']" />
            </div>
            <div class="wp-recipe">
                <span class="wp-spec">pattern:mosaic:{{ $first }}</span>
                <x-pd.copy-button text="pattern:mosaic:{{ $first }}" variant="ghost" size="sm" class="wp-copy">Copy</x-pd.copy-button>
            </div>
        </div>
        <footer class="pd-card-footer">
            <x-pd.button icon="download" class="wp-save"><span>Download <span class="wp-tag">PNG</span></span></x-pd.button>
        </footer>
    </section>
</main>
</body>
</html>
