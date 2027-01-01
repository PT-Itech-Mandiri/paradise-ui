{{--
  Panels whose border can be pulled: <x-pd.resizable><x-pd.resizable.panel :size="35" :min="20">...</x-pd.resizable.panel>
  <x-pd.resizable.handle /><x-pd.resizable.panel :min="30">...</x-pd.resizable.panel></x-pd.resizable>. Sizes are percent.
--}}
@props(['orientation' => 'horizontal'])
<div {{ $attributes->class('pd-resizable') }} data-orientation="{{ $orientation === 'vertical' ? 'vertical' : 'horizontal' }}">{{ $slot }}</div>
