{{-- Sign in: mail and password, then a code. Nothing is sent: after the code it goes to the home screen. --}}
@php
    $glyphs = [
        'pipestack' => 'M16.1 41.1L16.1 41.1A22.7 22.7 0 0 1 3.8 32.2L3.8 32.2A5.0 5.0 0 0 0 -4.2 32.7L-4.2 32.7A22.6 22.6 0 0 1 -42.3 30.5A22.6 22.6 0 0 1 -24.3 -3.0L-24.3 -3.0A5.0 5.0 0 0 0 -20.6 -10.2L-20.6 -10.2A22.6 22.6 0 0 1 0.2 -42.0A22.6 22.6 0 0 1 20.3 -9.7L20.3 -9.7A5.0 5.0 0 0 0 24.8 -2.9L24.8 -2.9A22.5 22.5 0 0 1 44.8 23.6A22.5 22.5 0 0 1 16.6 41.3ZM34.0 19.1L34.0 19.1L34.0 19.1L34.0 19.0L34.0 19.0L34.0 18.7L34.0 18.7L34.0 18.7L34.0 18.6L34.0 18.4A11.4 11.4 0 0 0 16.2 9.9A11.4 11.4 0 0 0 17.1 29.6A11.4 11.4 0 0 0 34.0 19.4ZM11.4 -20.2L11.4 -20.2L11.4 -20.2L11.4 -20.2L11.4 -20.3L11.4 -20.5L11.4 -20.6L11.4 -20.6L11.4 -20.6L11.4 -20.9A11.4 11.4 0 0 0 -6.6 -28.8A11.4 11.4 0 0 0 -5.0 -9.1A11.4 11.4 0 0 0 11.4 -19.9ZM-11.1 19.1L-11.1 19.1L-11.1 19.1L-11.1 19.0L-11.1 19.0L-11.1 18.7L-11.1 18.7L-11.1 18.7L-11.1 18.6L-11.1 18.4A11.4 11.4 0 0 0 -28.9 9.9A11.4 11.4 0 0 0 -28.0 29.6A11.4 11.4 0 0 0 -11.1 19.4Z',
        'flange' => 'M-38.2 -25.5L-38.2 -25.5L-38.2 -25.6L-37.4 -26.7L-37.3 -26.8L-36.5 -27.9A45.9 45.9 0 0 1 41.8 -18.9A45.9 45.9 0 0 1 -3.0 45.8A45.9 45.9 0 0 1 -39.0 -24.3ZM18.4 -33.3L18.4 -33.3L18.4 -33.3L18.4 -33.4L18.4 -33.5L18.4 -33.6L18.4 -33.6A4.7 4.7 0 0 0 11.1 -37.1A4.7 4.7 0 0 0 11.5 -29.1A4.7 4.7 0 0 0 18.4 -33.2ZM-9.0 -33.3L-9.0 -33.3L-9.0 -33.3L-9.0 -33.4L-9.0 -33.5L-9.0 -33.6L-9.0 -33.6A4.7 4.7 0 0 0 -16.3 -37.1A4.7 4.7 0 0 0 -16.0 -29.1A4.7 4.7 0 0 0 -9.0 -33.2ZM37.9 -13.8L37.9 -13.8L37.9 -13.8L37.9 -13.9L37.9 -14.0L37.9 -14.1L37.9 -14.1A4.7 4.7 0 0 0 30.6 -17.7A4.7 4.7 0 0 0 31.0 -9.6A4.7 4.7 0 0 0 37.9 -13.7ZM-28.5 -13.8L-28.5 -13.8L-28.5 -13.8L-28.5 -13.9L-28.5 -14.0L-28.5 -14.1L-28.5 -14.1A4.7 4.7 0 0 0 -35.8 -17.7A4.7 4.7 0 0 0 -35.5 -9.6A4.7 4.7 0 0 0 -28.5 -13.7ZM14.5 0.0L14.5 0.0L14.5 -0.0L14.4 -0.4L14.4 -0.5L14.4 -0.9A14.4 14.4 0 0 0 -7.6 -12.3A14.4 14.4 0 0 0 -7.2 12.5A14.4 14.4 0 0 0 14.4 0.4ZM37.9 13.7L37.9 13.7L37.9 13.6L37.9 13.5L37.9 13.5L37.9 13.4L37.9 13.3A4.7 4.7 0 0 0 30.6 9.8A4.7 4.7 0 0 0 31.0 17.9A4.7 4.7 0 0 0 37.9 13.8ZM-28.5 13.7L-28.5 13.7L-28.5 13.6L-28.5 13.5L-28.5 13.5L-28.5 13.4L-28.5 13.3A4.7 4.7 0 0 0 -35.8 9.8A4.7 4.7 0 0 0 -35.5 17.9A4.7 4.7 0 0 0 -28.5 13.8ZM-9.0 33.2L-9.0 33.2L-9.0 33.1L-9.0 33.0L-9.0 32.9L-9.0 32.9L-9.0 32.8A4.7 4.7 0 0 0 -16.3 29.3A4.7 4.7 0 0 0 -16.0 37.3A4.7 4.7 0 0 0 -9.0 33.2ZM18.4 33.2L18.4 33.2L18.4 33.1L18.4 33.0L18.4 32.9L18.4 32.9L18.4 32.8A4.7 4.7 0 0 0 11.1 29.3A4.7 4.7 0 0 0 11.5 37.3A4.7 4.7 0 0 0 18.4 33.2Z',
        'valve' => 'M22 -45L22 -45A5 5 0 0 1 27 -40L27 -40A5 5 0 0 1 22 -35L9 -35A4 4 0 0 0 5 -31L5 -26A4 4 0 0 0 9 -22L12 -22A4 4 0 0 1 16 -18L16 -12A9 9 0 0 0 25 -3L29 -3A4 4 0 0 0 33 -7L33 -7A4 4 0 0 1 37 -11L41 -11A4 4 0 0 1 45 -7L45 35A4 4 0 0 1 41 39L37 39A4 4 0 0 1 33 35L33 35A4 4 0 0 0 29 31L-29 31A4 4 0 0 0 -33 35L-33 35A4 4 0 0 1 -37 39L-41 39A4 4 0 0 1 -45 35L-45 -7A4 4 0 0 1 -41 -11L-37 -11A4 4 0 0 1 -33 -7L-33 -7A4 4 0 0 0 -29 -3L-25 -3A9 9 0 0 0 -16 -12L-16 -18A4 4 0 0 1 -12 -22L-9 -22A4 4 0 0 0 -5 -26L-5 -31A4 4 0 0 0 -9 -35L-22 -35A5 5 0 0 1 -27 -40L-27 -40A5 5 0 0 1 -22 -45Z',
        'warehouse' => 'M-43.4 40.6L-43.4 40.6A3.6 3.6 0 0 1 -47 37.0L-47 -10.3A3.6 3.6 0 0 1 -45.2 -13.3L-1.8 -40.1A3.6 3.6 0 0 1 1.8 -40.1L45.2 -13.3A3.6 3.6 0 0 1 47 -10.3L47 37.0A3.6 3.6 0 0 1 43.3 40.6ZM-27 40.6L-27 40.6L-27 -3.3L27 -3.3L27 40.6M-27 11.6L-27 11.6L27 11.6M-27 26.1L-27 26.1L27 26.1',
    ];
    $menus = [
        'Goods' => [
            ['Flanges', 'Weld neck, slip on, blind', 'flange', 'product'],
            ['Valves', 'Gate, ball, butterfly', 'valve', 'product'],
        ],
        'Service' => [
            ['Delivery', 'Our trucks, six days a week', null, 'orders'],
            ['Storage', 'We keep it until you need it', 'warehouse', 'orders'],
        ],
    ];
    $to = fn (string $id) => url("screens/$id");
@endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-style="lobby" data-accent="red">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Sign in</title>
    <x-pd.head play />
    <link rel="stylesheet" href="{{ asset('paradise/screens/app.css') }}">
    <link rel="stylesheet" href="{{ asset('paradise/screens/sign-in.css') }}">
    <script src="{{ asset('paradise/screens/sign-in.js') }}" defer></script>
</head>
<body>
<div class="si-page" data-c="screen">
    <div class="si-side">
        <header class="si-head">
            <span class="si-brand">
                <x-pd.glyph :icon="['filled' => $glyphs['pipestack']]" filled class="si-logo" />
                <span class="si-name">Example Pipe Co.</span>
            </span>
            <x-pd.nav label="Site" class="si-nav">
                @foreach ($menus as $name => $cards)
                    <x-pd.nav.panel :label="$name">
                        @foreach ($cards as [$title, $text, $glyph, $page])
                            <li>
                                <a class="pd-nav-card" href="{{ $to($page) }}">
                                    @if ($glyph)<x-pd.glyph :icon="['outline' => $glyphs[$glyph]]" />@else<x-pd.icon name="truck-delivery" />@endif
                                    <span><span class="pd-nav-title">{{ $title }}</span><span class="pd-nav-text">{{ $text }}</span></span>
                                </a>
                            </li>
                        @endforeach
                    </x-pd.nav.panel>
                @endforeach
                <x-pd.nav.item :href="$to('sign-in')" :current="false">Help</x-pd.nav.item>
            </x-pd.nav>
        </header>
        <main class="si-main">
            <form class="pd-form si-step" method="post" id="si-first">
                @csrf
                <div>
                    <h1 class="si-title">Sign in</h1>
                    <p class="si-lead">Welcome back to the yard.</p>
                </div>
                <x-pd.input-group name="mail" label="Mail" value="mira@example.com" type="email" required autocomplete="username" placeholder="name@example.com">
                    <x-slot:before><x-pd.icon name="mail" /></x-slot:before>
                </x-pd.input-group>
                <div class="pd-field">
                    <div class="si-line">
                        <label class="pd-label" for="si-password">Password</label>
                        <x-pd.link :href="$to('sign-in')" class="si-forgot">Forgotten?</x-pd.link>
                    </div>
                    {{-- The demo shows a password that is filled in; the parts never send one back to a page. --}}
                    <div class="pd-input-group">
                        <span class="pd-input-group-addon"><x-pd.icon name="lock" /></span>
                        <input class="pd-input" id="si-password" name="password" type="password" value="not a real one" required minlength="8" autocomplete="current-password">
                        <x-pd.icon-button label="Show the password" icon="eye" size="icon-sm" id="si-seen" aria-pressed="false" />
                    </div>
                    <p class="pd-error" id="si-password-error"></p>
                </div>
                <x-pd.checkbox name="stay" label="Stay signed in on this computer" checked />
                <x-pd.button type="submit" size="lg">Sign in</x-pd.button>
                <x-pd.separator label="or" />
                <x-pd.button variant="outline" size="lg" icon="mail">Send me a link</x-pd.button>
            </form>
            <form class="pd-form si-step" method="post" id="si-second" data-next="{{ $to('dashboard') }}" hidden>
                @csrf
                <div>
                    <h1 class="si-title">Your code</h1>
                    <p class="si-lead">We sent six numbers to mira@example.com.</p>
                </div>
                <x-pd.otp-field name="code" label="Code" :split="3" help="It works for ten minutes." required />
                <x-pd.button type="submit" size="lg">Go on</x-pd.button>
                <x-pd.button variant="ghost" icon="arrow-left" id="si-back">Another address</x-pd.button>
            </form>
        </main>
    </div>
    <aside class="si-art" aria-hidden="true">
        <x-pd.glyph :icon="['outline' => $glyphs['flange']]" class="si-art-flange" />
        <div class="si-art-floor"></div>
        <x-pd.drawing name="line" />
    </aside>
</div>
</body>
</html>
