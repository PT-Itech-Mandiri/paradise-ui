{{-- A book with pages that bend: a cover and back-cover slot, and <x-pd.book-page> in between. Sends pd:change. --}}
@props(['label', 'cover' => null, 'backCover' => null, 'color' => null, 'ink' => null, 'ratio' => 0.74, 'maxPage' => 400, 'view' => 'auto', 'page' => null])
@php
    $plain = fn ($c) => str_replace(';', '', $c);
    $style = implode('; ', array_filter([
        $color !== null ? '--cover: '.$plain($color) : null,
        ($ink ?? ($color !== null ? '#fff' : null)) !== null ? '--ink: '.$plain($ink ?? '#fff') : null,
    ]));
@endphp
<div {{ $attributes->class('pd-book') }} role="group" aria-roledescription="book" aria-label="{{ $label }}" @if ($style !== '') style="{{ $style }}" @endif data-ratio="{{ $ratio }}" data-max="{{ $maxPage }}" data-view="{{ $view }}" @if ($page !== null) data-page="{{ $page }}" @endif>
    {{ $cover }}
    {{ $slot }}
    {{ $backCover }}
</div>
