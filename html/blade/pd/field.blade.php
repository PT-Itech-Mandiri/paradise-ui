{{-- Label, control, help and error of one question. The slot is the control, and without a label only that. --}}
@props(['id', 'label' => null, 'help' => null, 'error' => null, 'optional' => false, 'reserve' => false])
@if ($label === null && $help === null && $error === null)
{{ $slot }}
@else
<div {{ $attributes->class('pd-field') }}>
    @if ($label)
        <label class="pd-label" for="{{ $id }}">{{ $label }}@if ($optional) <span class="pd-optional">(optional)</span>@endif</label>
    @endif
    {{ $slot }}
    @if ($help)
        <p class="pd-help" id="{{ $id }}-help">{{ $help }}</p>
    @endif
    <p class="pd-error" id="{{ $id }}-error" @if ($reserve) data-reserve @endif>{{ $error }}</p>
</div>
@endif
