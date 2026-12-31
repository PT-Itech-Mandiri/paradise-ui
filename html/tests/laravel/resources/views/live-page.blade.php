<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Live {{ $at }}</title>
    <x-pd.head />
    @livewireStyles
</head>
<body>
    <main style="padding:24px" data-ready>
        <h1>Page {{ $at }}</h1>
        <a href="{{ $at === 'one' ? '/live/two' : '/live' }}" wire:navigate>Other page</a>
        <livewire:trial />
    </main>
    @livewireScripts
</body>
</html>
