{{-- One of our own icons, from its drawing: :icon="['outline' => path, 'filled' => path]". With label it is read aloud. --}}
@props(['icon', 'filled' => false, 'label' => null])
<svg {{ $attributes->class('pd-glyph') }} viewBox="-52 -52 104 104" @if ($label) role="img" aria-label="{{ $label }}" @else aria-hidden="true" @endif @if ($filled) data-filled @endif><path d="{{ $filled ? $icon['filled'] : $icon['outline'] }}"></path></svg>
