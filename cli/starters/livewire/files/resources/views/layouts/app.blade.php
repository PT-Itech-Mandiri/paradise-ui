@php $styles = ['lobby' => 'Lobby', 'steel' => 'Steel', 'outline' => 'Outline', 'pop' => 'Pop', 'console' => 'Console', 'linen' => 'Linen', 'foundry' => 'Foundry', 'brand' => 'Brand']; @endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}"{{dark}} data-style="{{style}}" data-accent="{{accent}}"{{densityAttr}}>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title ?? '{{title}}' }}</title>
    <x-pd.head />
    <link rel="stylesheet" href="{{ asset('style.css') }}">
    @livewireStyles
</head>
<body>
    <header class="pd-top-bar">
        <b class="brand">{{title}}</b>
        <span class="pd-space"></span>
        <x-pd.select :options="$styles" size="sm" class="look" data-pd-look="style" aria-label="Style" />
        <x-pd.button variant="ghost" size="icon-sm" icon="mode" data-pd-look="mode" aria-label="Dark" />
    </header>
    {{ $slot }}
    @livewireScripts
</body>
</html>
