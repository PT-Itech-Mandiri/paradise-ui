{{--
  A panel from the side: right, left or bottom. Open it as a dialog, with <x-pd.button commandfor="order" command="show-modal">.
  A form goes round everything with the attribute form: <x-pd.drawer form method="post" action="...">.
--}}
@props(['id', 'title', 'text' => null, 'footer' => null, 'side' => 'right', 'open' => false, 'form' => false, 'closeLabel' => 'Close'])
@php $box = ['wire:key', 'class', 'style', 'closedby']; @endphp
<dialog
    {{ $attributes->only($box)->class('pd-drawer')->merge(['data-side' => $side, 'closedby' => 'any']) }}
    id="{{ $id }}" aria-labelledby="{{ $id }}-title" @if ($text) aria-describedby="{{ $id }}-text" @endif
    @if ($open) data-open @endif wire:ignore.self
>
    @if ($form)<form {{ $attributes->except($box) }}>@endif
        @if ($form && strtolower($attributes->get('method', 'get')) === 'post') @csrf @endif
        <div class="pd-drawer-header">
            <h2 class="pd-dialog-title" id="{{ $id }}-title">{{ $title }}</h2>
            @if ($text)<p class="pd-drawer-text" id="{{ $id }}-text">{{ $text }}</p>@endif
        </div>
        <div class="pd-drawer-body">{{ $slot }}</div>
        @if ($footer)<div {{ $footer->attributes->class('pd-drawer-footer') }}>{{ $footer }}</div>@endif
    @if ($form)</form>@endif
    <x-pd.button variant="ghost" size="icon-sm" icon="x" class="pd-dialog-close" commandfor="{{ $id }}" command="close" aria-label="{{ $closeLabel }}" />
</dialog>
