{{-- A panel in a frame of welded pipe. The script draws the pipe from the size it has. The perch slot sits on top of it. --}}
@props(['title' => null, 'tone' => 'steel', 'sign' => 'navy', 'perch' => null, 'id' => null])
@php $id ??= 'pipe-'.(trim(preg_replace('/[^a-z0-9]+/i', '-', $title ?? 'frame'), '-') ?: 'field'); @endphp
<section {{ $attributes->class('pd-pipe-frame') }} data-pipe="{{ $tone }}" data-sign="{{ $sign }}" @if ($title !== null) aria-labelledby="{{ $id }}" @endif>
    @if ($perch)<div class="pd-pipe-perch" aria-hidden="true">{{ $perch }}</div>@endif
    <div class="pd-pipe-plate" aria-hidden="true"></div>
    @if ($title !== null)
        @php
            $screw = '<svg viewBox="-6 -6 12 12" aria-hidden="true"><circle r="5.6" cy="0.6" fill="#2c1e52" opacity="0.35"/><circle r="5" fill="#aeb2ba"/><path d="M-2.6 2.6L2.6 -2.6" stroke="#77748c" stroke-width="1.8" stroke-linecap="round"/></svg>';
        @endphp
        <div class="pd-pipe-sign"><h2 id="{{ $id }}">{!! $screw !!}<span>{{ $title }}</span>{!! $screw !!}</h2></div>
    @endif
    <div class="pd-pipe-body">{{ $slot }}</div>
</section>
