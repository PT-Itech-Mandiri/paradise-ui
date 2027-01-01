{{--
  A year of days, drawn by paradise.js. days is how much on which day, by dates like 2026-03-04, and end is the last one shown.
  pick makes a press on a day send pd:pick. Without script one line says how much there was.
--}}
@props(['label', 'days', 'end', 'weeks' => 53, 'steps' => [1, 3, 6, 10], 'unit' => ['entry', 'entries'], 'weekStart' => 1, 'locale' => 'en-GB', 'pick' => false])
@php
    $days = collect($days);
    $total = $days->sum();
    $on = $days->filter(fn ($n) => $n > 0)->count();
@endphp
<div {{ $attributes->class('pd-heatmap') }} data-label="{{ $label }}" data-end="{{ $end }}" @if ($weeks !== 53) data-weeks="{{ $weeks }}" @endif @if ($steps !== [1, 3, 6, 10]) data-steps="{{ implode(',', $steps) }}" @endif data-unit="{{ implode('|', $unit) }}" @if ($weekStart !== 1) data-week-start="{{ $weekStart }}" @endif @if ($locale !== 'en-GB') data-locale="{{ $locale }}" @endif @if ($pick) data-pick @endif data-days="{{ json_encode((object) $days->all()) }}">
    <p class="pd-heatmap-plain">{{ $label }}: {{ number_format($total) }} {{ $unit[$total == 1 ? 0 : 1] }} on {{ number_format($on) }} {{ $on === 1 ? 'day' : 'days' }}.</p>
</div>
