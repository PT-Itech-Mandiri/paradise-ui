{{--
  The frame of an app, in resources/views/components/screen/frame.blade.php: <x-screen.frame page="orders" title="Orders"
  :crumbs="['Home' => url('screens/dashboard'), 'Orders' => null]" fill>...</x-screen.frame>. Its files lie in
  public/paradise/screens. Rename the pages and the news to those of your app.
--}}
@props(['page', 'title', 'crumbs' => [], 'fill' => false, 'css' => true, 'js' => true, 'play' => false])
@php
    $pages = [
        'dashboard' => ['Home', 'home', 0],
        'orders' => ['Orders', 'truck-delivery', 12],
        'product' => ['Products', 'box', 0],
        'quotation' => ['Quotations', 'file-invoice', 0],
        'inbox' => ['Inbox', 'message-2', 3],
        'library' => ['Library', 'photo', 0],
        'workspace' => ['Workspace', 'users', 0],
    ];
    $news = [
        ['SO-1042 left the warehouse', '8 minutes ago', 'success'],
        ['Acme Refinery asked for a new price', '1 hour ago', 'primary'],
        ['Gasket 6 inch is below its least stock', 'Yesterday, 16:20', 'warning'],
    ];
    $to = fn (string $id) => url("screens/$id");
@endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-style="lobby" data-accent="red">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }}</title>
    <x-pd.head :$play />
    <link rel="stylesheet" href="{{ asset('paradise/screens/app.css') }}">
    @if ($css)<link rel="stylesheet" href="{{ asset("paradise/screens/$page.css") }}">@endif
    @if ($js)<script src="{{ asset("paradise/screens/$page.js") }}" defer></script>@endif
</head>
<body>
<x-pd.shell @class(['sc-shell-fill' => $fill])>
    <x-slot:sidebar>
        <x-pd.sidebar>
            <x-slot:header><svg class="sc-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="7" r="4"/><circle cx="7" cy="16.5" r="4"/><circle cx="17" cy="16.5" r="4"/></svg><b class="sc-name">Example Pipe Co.</b></x-slot:header>
            <x-pd.sidebar.group>
                @foreach ($pages as $id => [$label, $picture, $count])
                    <a class="pd-sidebar-item" href="{{ $to($id) }}" @if ($id === $page) aria-current="page" @endif>
                        <x-pd.icon :name="$picture" />
                        <span>{{ $label }}</span>
                        @if ($count)<span class="pd-badge sc-count" data-variant="destructive">{{ $count }}<span class="pd-sr-only"> open</span></span>@endif
                    </a>
                @endforeach
            </x-pd.sidebar.group>
            <x-slot:footer>
                <x-pd.sidebar.item :href="$to('settings')" icon="settings" :current="$page === 'settings'">Settings</x-pd.sidebar.item>
            </x-slot:footer>
        </x-pd.sidebar>
    </x-slot:sidebar>
    <x-pd.top-bar>
        <x-pd.sidebar.button />
        @if ($crumbs)<x-pd.breadcrumb :steps="$crumbs" />@endif
        <span class="pd-space"></span>
        <x-pd.button variant="outline" commandfor="palette" command="show-modal" class="sc-find"><x-pd.icon name="search" />Search<x-pd.kbd.group><x-pd.kbd>Ctrl</x-pd.kbd><x-pd.kbd>K</x-pd.kbd></x-pd.kbd.group></x-pd.button>
        <x-pd.button variant="ghost" size="icon" commandfor="palette" command="show-modal" class="sc-find-small" aria-label="Search"><x-pd.icon name="search" /></x-pd.button>
        <x-pd.popover id="news" title="News" align="end" variant="ghost" size="icon" class="sc-news" aria-label="News, 3 unread">
            <x-slot:label><x-pd.icon name="bell" /><span class="sc-dot" aria-hidden="true"></span></x-slot:label>
            <x-pd.timeline>
                @foreach ($news as [$what, $when, $tone])
                    <x-pd.timeline.item :title="$what" :time="$when" :tone="$tone" />
                @endforeach
            </x-pd.timeline>
        </x-pd.popover>
        <x-pd.user-menu id="account" name="Mira Gasket" email="mira@example.com">
            <x-pd.menu.item :href="$to('settings')" icon="user">Profile</x-pd.menu.item>
            <x-pd.menu.item :href="$to('settings')" icon="settings">Settings</x-pd.menu.item>
            <x-pd.user-menu.sign-out :href="$to('sign-in')" />
        </x-pd.user-menu>
    </x-pd.top-bar>
    <main {{ $attributes->class($fill ? 'sc-fill' : 'sc-main') }}>{{ $slot }}</main>
</x-pd.shell>
<x-pd.command id="palette">
    <x-pd.command.group id="palette-pages" label="Pages">
        @foreach ($pages + ['settings' => ['Settings', 'settings', 0]] as $id => [$label, $picture])
            <x-pd.command.item :icon="$picture" :href="$to($id)">{{ $label }}</x-pd.command.item>
        @endforeach
    </x-pd.command.group>
    <x-pd.command.group id="palette-actions" label="Actions">
        <x-pd.command.item icon="plus" keys="N" words="offer price" :href="$to('quotation')">New quotation</x-pd.command.item>
        <x-pd.command.item icon="chart-bar" words="report chart" :href="$to('dashboard')">Sales of this month</x-pd.command.item>
    </x-pd.command.group>
</x-pd.command>
</body>
</html>
