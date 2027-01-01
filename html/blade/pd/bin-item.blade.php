{{-- One thing of <x-pd.drag-to-bin>. name is read aloud. --}}
@props(['id', 'name'])
<li {{ $attributes }} data-id="{{ $id }}" data-name="{{ $name }}">{{ $slot }}</li>
