{{--
  Toggles in a row: <x-pd.toggle-group label="Side of the text"><x-pd.toggle value="left" pressed>Left</x-pd.toggle>...
  multiple lets more than one be on. The group says pd:change with what is on in event.detail.value.
--}}
@props(['label', 'multiple' => false, 'orientation' => 'horizontal'])
<div {{ $attributes->class('pd-toggle-group') }} role="group" aria-label="{{ $label }}" @if ($multiple) data-multiple @endif @if ($orientation === 'vertical') data-orientation="vertical" @endif>
    {{ $slot }}
</div>
