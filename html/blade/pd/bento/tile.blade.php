{{-- One tile, 1, 2 or 4 columns wide and 1 or 2 rows high. label is read out when it is moved. --}}
@aware(['sortable' => false, 'name' => null])
@props(['id', 'label', 'cols' => 1, 'rows' => 1])
<li {{ $attributes->class('pd-bento-tile') }} data-sort-item="{{ $id }}" data-name="{{ $label }}" @if ($cols > 1) data-cols="{{ $cols }}" @endif @if ($rows > 1) data-rows="{{ $rows }}" @endif>
    @if ($sortable)<x-pd.grip :$label />@endif
    <div class="pd-sort-body">{{ $slot }}</div>
    @if ($name)<input type="hidden" name="{{ $name }}[]" value="{{ $id }}">@endif
</li>
