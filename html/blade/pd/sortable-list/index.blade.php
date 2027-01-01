{{--
  Lines put in order: <x-pd.sortable-list label="Steps" name="steps"><x-pd.sortable-list.item id="cut" label="Cut the
  pipe" /></x-pd.sortable-list>. name="steps" sends steps[] in order; size="10" shows numbered pages.
--}}
@props(['label', 'size' => null, 'name' => null, 'disabled' => false])
<div {{ $attributes->class('pd-sortable') }} @if ($size) data-size="{{ $size }}" @endif @if ($disabled) data-disabled @endif>
    <ul aria-label="{{ $label }}" data-sort-lane="list">{{ $slot }}</ul>
</div>
