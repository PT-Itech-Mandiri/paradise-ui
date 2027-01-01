{{-- A line: <x-pd.separator />, <x-pd.separator label="or" />, <x-pd.separator vertical /> in a row. --}}
@props(['label' => null, 'vertical' => false])
@if ($label === null)
    @if ($vertical)
        <div {{ $attributes->class('pd-separator') }} role="separator" aria-orientation="vertical" data-orientation="vertical"></div>
    @else
        <hr {{ $attributes->class('pd-separator') }}>
    @endif
@else
    <div {{ $attributes->class('pd-separator-label') }}>
        <hr class="pd-separator">
        <span>{{ $label }}</span>
        <span class="pd-separator" aria-hidden="true"></span>
    </div>
@endif
