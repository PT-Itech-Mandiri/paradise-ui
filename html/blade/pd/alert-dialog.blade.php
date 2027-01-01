{{--
  Asks before something that cannot be undone. Open it with <x-pd.button commandfor="delete-order" command="show-modal">.
  <x-pd.alert-dialog id="delete-order" title="Delete SO-1042?" action="Delete order" danger icon="trash">It cannot be undone.</x-pd.alert-dialog>
  The action sends the form. Without method and action it only closes, with returnValue "ok".
--}}
@props(['id', 'title', 'action', 'cancel' => 'Cancel', 'danger' => false, 'icon' => null, 'open' => false])
@php $box = ['wire:key', 'class', 'style']; @endphp
<dialog
    {{ $attributes->only($box)->class('pd-dialog pd-alert-dialog') }}
    id="{{ $id }}" role="alertdialog" closedby="closerequest" aria-labelledby="{{ $id }}-title" aria-describedby="{{ $id }}-text"
    @if ($danger) data-danger @endif @if ($open) data-open @endif wire:ignore.self
>
    <div class="pd-alert-dialog-head">
        @if ($icon)<span class="pd-alert-dialog-icon" aria-hidden="true"><x-pd.icon :name="$icon" /></span>@endif
        <div class="pd-alert-dialog-words">
            <h2 class="pd-dialog-title" id="{{ $id }}-title">{{ $title }}</h2>
            <div class="pd-dialog-text" id="{{ $id }}-text">{{ $slot }}</div>
        </div>
    </div>
    <form {{ $attributes->except($box)->merge(['method' => 'dialog']) }}>
        @if (strtolower($attributes->get('method', 'dialog')) === 'post') @csrf @endif
        <div class="pd-dialog-footer">
            <x-pd.button variant="outline" commandfor="{{ $id }}" command="close">{{ $cancel }}</x-pd.button>
            <x-pd.button :variant="$danger ? 'destructive' : 'default'" type="submit" value="ok">{{ $action }}</x-pd.button>
        </div>
    </form>
</dialog>
