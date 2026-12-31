{{-- A button and its menu: <x-pd.menu id="actions" label="Actions"><x-pd.menu.item icon="printer">Print</x-pd.menu.item></x-pd.menu> --}}
@props(['id', 'label', 'align' => 'end', 'variant' => 'outline', 'size' => 'default', 'icon' => null])
<x-pd.button :$variant :$size :$icon id="{{ $id }}-button" popovertarget="{{ $id }}" aria-haspopup="menu" aria-expanded="false" {{ $attributes }}>{{ $label }}</x-pd.button>
<div class="pd-menu" id="{{ $id }}" popover role="menu" tabindex="-1" aria-labelledby="{{ $id }}-button" @if ($align !== 'end') data-align="{{ $align }}" @endif>
    {{ $slot }}
</div>
