{{--
  A month with what happens in it: <x-pd.month-calendar :events="[['id' => 1, 'title' => 'Review', 'date' => '2027-01-12',
  'end' => null, 'tone' => 'info']]" month="2027-01" />. Without script it is the list of the events.
--}}
@props(['events' => [], 'month' => null, 'today' => null, 'weekStart' => 'monday', 'max' => 3, 'label' => 'Calendar'])
@php
    $iso = fn ($d) => $d instanceof \DateTimeInterface ? $d->format('Y-m-d') : (preg_match('/^\d{4}-\d\d-\d\d/', (string) $d, $m) ? $m[0] : null);
@endphp
<div {{ $attributes->class('pd-month') }} @if ($month) data-month="{{ substr($month, 0, 7) }}" @endif @if ($iso($today)) data-today="{{ $iso($today) }}" @endif @if ($weekStart === 'sunday') data-week-start="sunday" @endif @if ($max != 3) data-max="{{ $max }}" @endif data-label="{{ $label }}">
    <ul class="pd-month-list">
        @foreach ($events as $e)
            @if ($from = $iso($e['date']))
                <li data-id="{{ $e['id'] }}" data-date="{{ $from }}" @if ($iso($e['end'] ?? null)) data-end="{{ $iso($e['end']) }}" @endif @if (! empty($e['tone'])) data-tone="{{ $e['tone'] }}" @endif><time datetime="{{ $from }}">{{ date('j M Y', strtotime($from)) }}</time> <span>{{ $e['title'] }}</span></li>
            @endif
        @endforeach
    </ul>
</div>
