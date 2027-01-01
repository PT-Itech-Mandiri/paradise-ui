{{--
  Buttons that belong together: <x-pd.button-group label="Print"><x-pd.button variant="outline">Print</x-pd.button>...
  orientation is horizontal or vertical.
--}}
@props(['label' => null, 'orientation' => 'horizontal'])
<div {{ $attributes->class('pd-button-group')->merge($label === null ? [] : ['aria-label' => $label]) }} role="group" @if ($orientation === 'vertical') data-orientation="vertical" @endif>
    {{ $slot }}
</div>
