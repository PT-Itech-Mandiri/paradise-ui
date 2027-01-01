{{-- One line. label is read out; what is shown is the slot, the label without one. --}}
@aware(['name' => null, 'disabled' => false])
@props(['id', 'label'])
<li {{ $attributes->class('pd-sortable-item') }} data-sort-item="{{ $id }}" data-name="{{ $label }}">
    <x-pd.grip :$label :$disabled />
    <div class="pd-sort-body">{{ $slot->isEmpty() ? $label : $slot }}</div>
    @if ($name)<input type="hidden" name="{{ $name }}[]" value="{{ $id }}">@endif
</li>
