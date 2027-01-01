{{-- One choice of the add menu. `on` says it is a chip already. --}}
@props(['name', 'value', 'on' => false])
<x-pd.menu.item data-filter-name="{{ $name }}" data-filter-value="{{ $value }}" :hidden="$on" :disabled="$on">{{ $name }}: {{ $value }}</x-pd.menu.item>
