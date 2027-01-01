{{--
  A page with its sidebar. In <head> goes <x-pd.head />, which keeps the sidebar as it was left.
  <x-pd.shell><x-slot:sidebar><x-pd.sidebar>...</x-pd.sidebar></x-slot:sidebar> ... the page ... </x-pd.shell>
--}}
@props(['sidebar'])
<div {{ $attributes->class('pd-shell') }}>
    {{ $sidebar }}
    <div class="pd-shell-page">{{ $slot }}</div>
</div>
