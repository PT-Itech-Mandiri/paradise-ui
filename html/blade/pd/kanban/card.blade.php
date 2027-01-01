{{-- One card. label is read out; the slot is what is shown. --}}
@aware(['key' => null, 'name' => null, 'disabled' => false])
@props(['id', 'label'])
<li {{ $attributes->class('pd-kanban-card') }} data-sort-item="{{ $id }}" data-name="{{ $label }}">
    <div class="pd-sort-body">{{ $slot->isEmpty() ? $label : $slot }}</div>
    <x-pd.grip :$label :$disabled />
    @if ($name)<input type="hidden" name="{{ $name }}[{{ $key }}][]" value="{{ $id }}" data-sort-input="lane">@endif
</li>
