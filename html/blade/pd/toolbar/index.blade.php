{{-- Tools that count as one stop for Tab: <x-pd.toolbar label="Letters"><x-pd.toolbar.button icon="bold" aria-label="Bold" /></x-pd.toolbar> --}}
@props(['label'])
<div {{ $attributes->class('pd-toolbar') }} role="toolbar" aria-label="{{ $label }}">{{ $slot }}</div>
