{{-- The border that is pulled, between two panels. --}}
@aware(['orientation' => 'horizontal'])
@props(['label' => 'Resize'])
<div {{ $attributes->class('pd-resizable-handle') }} role="separator" tabindex="0" aria-label="{{ $label }}" aria-orientation="{{ $orientation === 'vertical' ? 'horizontal' : 'vertical' }}"></div>
