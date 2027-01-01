@php
    // A made up year of reading: busy in spring, two weeks away in August, little on Sundays.
    $days ??= collect(range(0, 370))->mapWithKeys(function ($i) {
        $day = \Illuminate\Support\Carbon::parse('2026-11-18')->subDays($i);
        $mood = 5 + 4 * sin($day->month / 12 * M_PI * 2) + (($i * 53) % 29) / 14 * 7 - 7 - ($day->isSunday() ? 5 : 0);
        $away = $day->month === 8 && $day->day > 3 && $day->day < 18;

        return [$day->toDateString() => $away ? 0 : max($i < 9 ? 2 : 0, (int) round($mood))];
    })->all();
@endphp
<x-pd.heatmap label="Pages read on each day" :days="$days" end="2026-11-18" :unit="['page', 'pages']" />
