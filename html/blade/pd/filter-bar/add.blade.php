{{-- A button with a menu of what can still be filtered. Put filter-bar.choice lines in it, or any menu items. --}}
@props(['id', 'label' => 'Add filter', 'disabled' => false])
<x-pd.menu :$id :$label align="start" size="sm" icon="plus" class="pd-filter-add" :$disabled>{{ $slot }}</x-pd.menu>
