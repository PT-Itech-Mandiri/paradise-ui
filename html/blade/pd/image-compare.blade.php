{{--
  <x-pd.image-compare :before="['src' => '/day.jpg', 'alt' => 'by day', 'label' => 'Day']" :after="['src' => '/night.jpg', 'alt' => 'by night']" />
  value is how much of the first picture shows, 0 to 100. With name a form sends it; wire:model works on it too.
--}}
@props(['before', 'after', 'value' => 50, 'name' => null, 'label' => 'Compare the two pictures'])
@php
    $safe = static fn (string $url) => preg_match('~^(javascript|vbscript):|^data:(?!image/)~i', preg_replace('/[\x00-\x20\x7f]+/', '', $url)) ? '#' : $url;
    $value = round(max(0, min(100, $value)));
    $wire = $attributes->whereStartsWith('wire:model');
@endphp
<div {{ $attributes->whereDoesntStartWith('wire:model')->class('pd-image-compare')->merge(['style' => "--pd-at: $value;"]) }}>
    <img src="{{ $safe($after['src']) }}" alt="{{ $after['alt'] }}" draggable="false">
    <img class="pd-image-compare-before" src="{{ $safe($before['src']) }}" alt="{{ $before['alt'] }}" draggable="false">
    @isset($before['label'])<span class="pd-badge pd-image-compare-label" data-side="before">{{ $before['label'] }}</span>@endisset
    @isset($after['label'])<span class="pd-badge pd-image-compare-label" data-side="after">{{ $after['label'] }}</span>@endisset
    <input type="range" @if ($name !== null) name="{{ $name }}" @endif min="0" max="100" value="{{ $value }}" aria-label="{{ $label }}" aria-valuetext="{{ $value }}% of the first picture" {{ $wire }}>
    <span class="pd-image-compare-handle" aria-hidden="true"><span class="pd-image-compare-knob"><x-pd.icon name="arrows-horizontal" /></span></span>
</div>
