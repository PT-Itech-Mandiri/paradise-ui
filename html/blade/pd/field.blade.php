{{--
  Label, control, help and error of one question. The slot is the control, and without a label only that. wrong is what it says
  when the browser finds the mistake before anything is sent; without it the browser's own words stand there.
--}}
@props(['id', 'label' => null, 'help' => null, 'error' => null, 'optional' => false, 'reserve' => false, 'wrong' => null])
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
    <p class="pd-error" id="{{ $id }}-error" @if ($reserve) data-reserve @endif>{{ $error ?? $wrong }}</p>
</div>
@endif
