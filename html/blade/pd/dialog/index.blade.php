{{--
  Open it with <x-pd.button commandfor="new-order" command="show-modal">. From Livewire: $this->dispatch('pd:close', id: 'new-order').
  open shows it at once, for a form that comes back with errors: :open="$errors->order->isNotEmpty()".
  The slot is the body. A form goes round everything with the attribute form: <x-pd.dialog form method="post" action="...">.
--}}
@props(['id', 'title', 'text' => null, 'footer' => null, 'size' => 'default', 'open' => false, 'form' => false, 'closeLabel' => 'Close'])
@php $box = ['wire:key', 'class', 'style', 'closedby']; @endphp
<dialog
    {{ $attributes->only($box)->class('pd-dialog')->merge(array_filter(['data-size' => $size === 'default' ? null : $size, 'closedby' => 'any'])) }}
    id="{{ $id }}" aria-labelledby="{{ $id }}-title" @if ($text) aria-describedby="{{ $id }}-text" @endif
    @if ($open) data-open @endif wire:ignore.self
>
    @if ($form)<form {{ $attributes->except($box) }}>@endif
        @if ($form && strtolower($attributes->get('method', 'get')) === 'post') @csrf @endif
        <div class="pd-dialog-header">
            <h2 class="pd-dialog-title" id="{{ $id }}-title">{{ $title }}</h2>
            @if ($text)<p class="pd-dialog-text" id="{{ $id }}-text">{{ $text }}</p>@endif
        </div>
        <div class="pd-dialog-body">{{ $slot }}</div>
        @if ($footer)<div {{ $footer->attributes->class('pd-dialog-footer') }}>{{ $footer }}</div>@endif
    @if ($form)</form>@endif
    <x-pd.button variant="ghost" size="icon-sm" icon="x" class="pd-dialog-close" commandfor="{{ $id }}" command="close" aria-label="{{ $closeLabel }}" />
</dialog>
