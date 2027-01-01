{{--
  Every page and action from the keyboard. Open it with commandfor and command="show-modal", or Ctrl K.
  <x-pd.command id="palette"><x-pd.command.group id="pages" label="Pages"><x-pd.command.item href="/orders">Orders</x-pd.command.item></x-pd.command.group></x-pd.command>
--}}
@props(['id', 'placeholder' => 'Search pages and actions', 'hotkey' => true, 'empty' => 'No page or action with that name', 'label' => 'Commands'])
<dialog {{ $attributes->class('pd-dialog pd-command') }} id="{{ $id }}" closedby="any" aria-label="{{ $label }}" @if (! $hotkey) data-hotkey="off" @endif wire:ignore.self>
    <div class="pd-command-head">
        <x-pd.icon name="search" />
        <input class="pd-command-input" type="text" role="combobox" aria-expanded="true" aria-controls="{{ $id }}-list" aria-autocomplete="list" aria-label="{{ $placeholder }}" placeholder="{{ $placeholder }}" autocomplete="off" spellcheck="false">
        <x-pd.kbd>Esc</x-pd.kbd>
    </div>
    <p class="pd-command-empty" role="status" hidden>{{ $empty }}</p>
    <div class="pd-command-list" id="{{ $id }}-list" role="listbox" aria-label="{{ $label }}">{{ $slot }}</div>
</dialog>
