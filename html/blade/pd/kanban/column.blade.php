{{-- One column. key is its id; limit is the most cards it takes. --}}
@aware(['empty' => 'No cards'])
@props(['key', 'title', 'limit' => null])
@php
    $n = substr_count((string) $slot, 'data-sort-item=');
    $full = $limit !== null && $n >= $limit;
@endphp
<div {{ $attributes->class('pd-kanban-column') }} data-sort-lane="{{ $key }}" data-lane-name="{{ $title }}" @if ($limit !== null) data-limit="{{ $limit }}" @endif @if ($full) data-full @endif>
    <div class="pd-kanban-head">
        <h3>{{ $title }}</h3>
        <span class="pd-kanban-count"><b>{{ $limit === null ? $n : "$n / $limit" }}</b><span class="pd-sr-only">{{ $full ? ' cards, full' : ' cards' }}</span></span>
    </div>
    <ul aria-label="{{ $title }}" data-sort-list>{{ $slot }}<li class="pd-kanban-empty">{{ $empty }}</li></ul>
</div>
