{{--
  On or off, such as bold in an editor: <x-pd.toggle icon="bold" aria-label="Bold" pressed />
  size is default or sm. In <x-pd.toggle-group> give each a value.
--}}
@props(['pressed' => false, 'size' => 'default', 'icon' => null])
<button {{ $attributes->class('pd-toggle')->merge(array_filter([
    'type' => 'button',
    'aria-pressed' => $pressed ? 'true' : 'false',
    'data-size' => $size === 'default' ? null : $size,
], fn ($v) => $v !== null)) }}>
    @if ($icon)<x-pd.icon :name="$icon" />@endif
    {{ $slot }}
</button>
