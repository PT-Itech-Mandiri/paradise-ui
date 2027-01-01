{{--
  Tiles of different sizes: <x-pd.bento label="Today" sortable><x-pd.bento.tile id="tons" label="Tons sold" :cols="2">...
  </x-pd.bento.tile></x-pd.bento>. name="tiles" sends tiles[] in order.
--}}
@props(['label', 'sortable' => false, 'name' => null])
<div {{ $attributes->class('pd-bento') }} @if ($sortable) data-sortable @endif>
    <ul aria-label="{{ $label }}" data-sort-lane="grid">{{ $slot }}</ul>
</div>
