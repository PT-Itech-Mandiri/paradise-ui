{{--
  The places of an app at the foot of a phone: <x-pd.bottom-bar><x-pd.bottom-bar.item icon="home" href="/" active>Home
  </x-pd.bottom-bar.item></x-pd.bottom-bar>. Put <x-pd.bottom-bar.space /> at the end of the page.
--}}
@props(['label' => 'Main', 'fixed' => true])
<nav {{ $attributes->class('pd-bottom-bar') }} aria-label="{{ $label }}" @if (! $fixed) data-fixed="false" @endif>
    <div class="pd-bottom-bar-row">
        {{ $slot }}
    </div>
</nav>
