{{-- Work items as rows: filter them, choose them, and move one on to its next state. --}}
@php
    // state => name, icon
    $states = ['backlog' => ['Backlog', 'circle-dashed'], 'progress' => ['In progress', 'circle-dot'], 'review' => ['In review', 'clock'], 'done' => ['Done', 'circle-check-filled']];
    // priority => name, variant of the badge, icon
    $priorities = ['urgent' => ['Urgent', 'destructive', 'alert-triangle'], 'high' => ['High', 'warning', 'flag-filled'], 'medium' => ['Medium', 'info', 'flag-filled'], 'low' => ['Low', 'neutral', 'flag-filled']];
    // Invented work. Hand the view your own in $items.
    $items ??= [
        ['SP-412', 'Verify mill test certificate batch 26B before loading bay 3', 'progress', 'urgent', ['Quality', 'Yard'], 'Sari Weldneck', 'Today', 4],
        ['SP-415', 'Update 12 in S80 seamless pipe weight table on quotation form', 'review', 'high', ['Catalogue', 'Pricing'], 'Budi Reducer', 'Tomorrow', 2],
        ['SP-419', 'Schedule crane inspection for rack row B and west gate', 'backlog', 'medium', ['Safety'], 'Mira Gasket', '18 Jan', 1],
        ['SP-407', 'Confirm flange gasket kit count for Port Example delivery', 'done', 'low', ['Dispatch'], 'Rudi Elbow', '14 Jan', 3],
    ];
@endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-style="lobby" data-accent="red">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Work items</title>
    <x-pd.head play />
    <link rel="stylesheet" href="{{ asset('paradise/screens/app.css') }}">
    <link rel="stylesheet" href="{{ asset('paradise/screens/work-item-row.css') }}">
    <script src="{{ asset('paradise/screens/work-item-row.js') }}" defer></script>
</head>
<body>
<main class="wi-page" data-c="screen">
    <h1 class="pd-sr-only">Work items</h1>
    <section class="pd-card wi-card">
        <header class="wi-head">
            <div>
                <h2 class="pd-card-title">Sprint 14 · Yard operations</h2>
                <p class="pd-card-text" aria-live="polite" id="wi-count">{{ count($items) }} items shown, 1 selected</p>
            </div>
            <div class="sc-row">
                <x-pd.segmented-control name="filter" label="Filter work items" value="all" size="sm" :options="['all' => 'All', 'open' => 'Open', 'done' => 'Done']" />
                <x-pd.button size="sm" icon="plus" id="wi-new">New item</x-pd.button>
            </div>
        </header>
        <ul class="wi-list" aria-label="Work items">
            @foreach ($items as [$id, $title, $state, $priority, $labels, $who, $due, $comments])
                <li class="wi-row" data-id="{{ $id }}" data-state="{{ $state }}" @if ($id === 'SP-412') data-selected @endif>
                    <input type="checkbox" class="pd-checkbox wi-pick" aria-label="Select {{ $id }}" @checked($id === 'SP-412')>
                    <button type="button" class="wi-state" aria-label="{{ $id }} status: {{ $states[$state][0] }}. Activate to advance"><x-pd.icon :name="$states[$state][1]" /></button>
                    <span class="wi-id">{{ $id }}</span>
                    <span class="wi-title">{{ $title }}</span>
                    <div class="wi-meta">
                        @foreach ($labels as $label)
                            <x-pd.tag :text="$label" />
                        @endforeach
                        <x-pd.badge :variant="$priorities[$priority][1]" class="wi-priority"><x-pd.icon :name="$priorities[$priority][2]" />{{ $priorities[$priority][0] }}</x-pd.badge>
                        <span class="wi-note sc-num"><x-pd.icon name="message-circle" />{{ $comments }}</span>
                        <span class="wi-note wi-due"><x-pd.icon name="calendar" />{{ $due }}</span>
                        <x-pd.avatar :name="$who" size="sm" />
                    </div>
                </li>
            @endforeach
        </ul>
    </section>
</main>
</body>
</html>
