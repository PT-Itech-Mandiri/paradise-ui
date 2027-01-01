{{--
  What narrows a list: chips in the chips slot, then <x-pd.filter-bar.add> and <x-pd.filter-bar.clear />. name="filter[]" is
  the field new chips send.
--}}
@props(['label' => 'Filters', 'name' => null, 'chips' => null])
<div {{ $attributes->class('pd-filter-bar') }} role="group" aria-label="{{ $label }}" @if ($name) data-name="{{ $name }}" @endif>
    <div class="pd-tag-list">{{ $chips }}</div>
    {{ $slot }}
</div>
