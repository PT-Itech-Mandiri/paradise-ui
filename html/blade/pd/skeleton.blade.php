{{-- Holds the place of what is loading: <x-pd.skeleton width="66%" />. In Livewire it is what placeholder() shows. --}}
@props(['width' => null, 'height' => null, 'round' => false])
<span {{ $attributes->class('pd-skeleton')->style(array_filter([$width ? "width:$width" : null, $height ? "height:$height" : null])) }} @if ($round) data-shape="round" @endif aria-hidden="true"></span>
