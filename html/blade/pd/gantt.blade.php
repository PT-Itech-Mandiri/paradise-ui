{{--
  Tasks over days: <x-pd.gantt label="Plan" :tasks="[['id' => 'plan', 'name' => 'Plan', 'start' => '2027-01-06', 'end' =>
  '2027-01-09', 'tone' => 'success']]" />. name="plan" sends plan[id][start] and plan[id][end] with a form.
--}}
@props(['label', 'tasks', 'dayWidth' => 32, 'today' => null, 'disabled' => false, 'name' => null])
@php
    $utc = new \DateTimeZone('UTC');
    $iso = fn ($d) => $d instanceof \DateTimeInterface ? $d->format('Y-m-d') : substr((string) $d, 0, 10);
    $number = fn ($d) => intdiv((new \DateTimeImmutable($iso($d), $utc))->getTimestamp(), 86400);
    $on = fn (int $n, string $how) => gmdate($how, $n * 86400);
    $now = $number($today ?? date('Y-m-d'));
    $all = collect($tasks)->map(function ($t) use ($number) {
        $a = $number($t['start']);
        return ['id' => $t['id'], 'name' => $t['name'], 'tone' => $t['tone'] ?? null, 'a' => $a, 'b' => max($a, $number($t['end']))];
    })->values();
    $from = ($all->min('a') ?? $now) - 7;
    $to = ($all->max('b') ?? $now) + 7;
@endphp
<div {{ $attributes->class('pd-gantt') }} @if ($dayWidth != 32) data-day-width="{{ $dayWidth }}" @endif data-today="{{ $on($now, 'Y-m-d') }}" style="--pd-day:{{ (int) $dayWidth }}px;--pd-days:{{ $to - $from + 1 }};--pd-today:{{ $now - $from }}">
    <div class="pd-gantt-box" role="region" aria-label="{{ $label }}" tabindex="0">
        <div class="pd-gantt-sheet">
            <div class="pd-gantt-days" aria-hidden="true" data-from="{{ $from }}">
                <div class="pd-gantt-name"></div>
                @for ($d = $from; $d <= $to; $d++)
                    <div class="pd-gantt-day" @if ($on($d, 'N') > 5) data-weekend @endif @if ($d === $now) data-today @endif><span>{{ $d === $from || $on($d, 'j') === '1' ? $on($d, 'M') : '' }}</span>{{ $on($d, 'j') }}</div>
                @endfor
            </div>
            <ul class="pd-gantt-rows">
                @foreach ($all as $t)
                    <li>
                        <span class="pd-gantt-name"><span title="{{ $t['name'] }}">{{ $t['name'] }}</span></span>
                        <div class="pd-gantt-lane">
                            <span class="pd-gantt-today" aria-hidden="true" @if ($now < $from || $now > $to) hidden @endif></span>
                            <button class="pd-gantt-bar" type="button" data-id="{{ $t['id'] }}" data-name="{{ $t['name'] }}" data-start="{{ $on($t['a'], 'Y-m-d') }}" data-end="{{ $on($t['b'], 'Y-m-d') }}" @if ($t['tone']) data-tone="{{ $t['tone'] }}" @endif aria-label="{{ $t['name'] }}, {{ $on($t['a'], 'j M') }} to {{ $on($t['b'], 'j M Y') }}" aria-roledescription="task bar" @if ($disabled) aria-disabled="true" @endif style="--pd-at:{{ $t['a'] - $from }};--pd-len:{{ $t['b'] - $t['a'] + 1 }}"><span>{{ $t['name'] }}</span></button>
                        </div>
                        @if ($name)
                            <input type="hidden" name="{{ $name }}[{{ $t['id'] }}][start]" value="{{ $on($t['a'], 'Y-m-d') }}" data-gantt="start">
                            <input type="hidden" name="{{ $name }}[{{ $t['id'] }}][end]" value="{{ $on($t['b'], 'Y-m-d') }}" data-gantt="end">
                        @endif
                    </li>
                @endforeach
            </ul>
        </div>
    </div>
    <p class="pd-sr-only" role="status"></p>
</div>
