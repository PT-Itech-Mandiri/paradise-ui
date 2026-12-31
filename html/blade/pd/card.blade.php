{{-- One subject on its own ground. flush lets a table run from edge to edge. as="form" makes the card a form. --}}
@props(['title' => null, 'text' => null, 'actions' => null, 'footer' => null, 'flush' => false, 'as' => 'section'])
<{{ $as }} {{ $attributes->class('pd-card') }}>
    @if ($title)
        <header class="pd-card-header">
            <h2 class="pd-card-title">{{ $title }}</h2>
            @if ($text)<p class="pd-card-text">{{ $text }}</p>@endif
            @if ($actions)<div {{ $actions->attributes->class('pd-card-action') }}>{{ $actions }}</div>@endif
        </header>
    @endif
    @if ($flush){{ $slot }}@else<div class="pd-card-body">{{ $slot }}</div>@endif
    @if ($footer)<footer {{ $footer->attributes->class('pd-card-footer') }}>{{ $footer }}</footer>@endif
</{{ $as }}>
