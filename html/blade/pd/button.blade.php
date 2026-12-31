{{--
  A button, or a link that looks like one when it has an href. type="submit" sends a form.
  With wire:click it shows by itself that it waits for the server.
--}}
@props(['variant' => 'default', 'size' => 'default', 'icon' => null, 'loading' => false])
@php
    $tag = $attributes->has('href') ? 'a' : 'button';
    $wait = $attributes->get('wire:click');
    $more = [
        'type' => $tag === 'button' ? 'button' : null,
        'data-variant' => $variant === 'default' ? null : $variant,
        'data-size' => $size === 'default' ? null : $size,
        'aria-busy' => $loading ? 'true' : null,
        'wire:loading.attr' => $wait ? 'aria-busy' : null,
        'wire:target' => $wait,
    ];
@endphp
<{{ $tag }} {{ $attributes->class('pd-button')->merge(array_filter($more, fn ($v) => $v !== null)) }}>
    @if ($icon)<x-pd.icon :name="$icon" />@endif
    {{ $slot }}
</{{ $tag }}>
