{{-- Full pages that follow each other: one <x-pd.story> for each. Open it with commandfor="the id" command="show-modal". --}}
@props(['id', 'label', 'start' => 0])
<dialog {{ $attributes->class('pd-stories') }} id="{{ $id }}" aria-label="{{ $label }}" @if ($start) data-start="{{ (int) $start }}" @endif>
    {{ $slot }}
    <button type="button" class="pd-button" data-close commandfor="{{ $id }}" command="close">Close</button>
</dialog>
