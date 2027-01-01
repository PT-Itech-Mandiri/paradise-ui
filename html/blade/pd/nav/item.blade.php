@props(['current' => null])
@php $current ??= $attributes->has('href') && rtrim(url($attributes->get('href')), '/') === rtrim(url()->current(), '/'); @endphp
<li><a {{ $attributes->class('pd-nav-link') }} @if ($current) aria-current="page" @endif>{{ $slot }}</a></li>
