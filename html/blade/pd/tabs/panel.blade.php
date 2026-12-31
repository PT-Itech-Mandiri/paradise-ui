@aware(['id', 'tabs', 'selected' => null])
@props(['name'])
<div {{ $attributes->class('pd-tab-panel') }} role="tabpanel" id="{{ $id }}-{{ $name }}" aria-labelledby="{{ $id }}-{{ $name }}-tab" tabindex="0" @if ($name !== ($selected ?? array_key_first($tabs))) hidden @endif>
    {{ $slot }}
</div>
