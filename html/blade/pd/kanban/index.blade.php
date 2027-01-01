{{--
  Columns of cards: <x-pd.kanban label="Orders" name="board"><x-pd.kanban.column key="new" title="To pick" :limit="3">
  <x-pd.kanban.card id="SO-1051" label="SO-1051">...</x-pd.kanban.card></x-pd.kanban.column></x-pd.kanban>.
  name="board" sends board[column][] with a form.
--}}
@props(['label', 'name' => null, 'disabled' => false, 'empty' => 'No cards'])
<div {{ $attributes->class('pd-kanban') }} @if ($name) data-name="{{ $name }}" @endif @if ($disabled) data-disabled @endif>
    <section aria-label="{{ $label }}">{{ $slot }}</section>
</div>
