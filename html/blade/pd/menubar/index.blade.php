{{-- File, Edit, View: <x-pd.menubar label="Document"> with <x-pd.menubar.menu id="file" label="File"> and menu lines. --}}
@props(['label'])
<div {{ $attributes->class('pd-menubar') }} role="menubar" aria-label="{{ $label }}">{{ $slot }}</div>
