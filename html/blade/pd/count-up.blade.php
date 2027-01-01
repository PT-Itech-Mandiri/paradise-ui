{{-- A number on wheels. format is what Intl.NumberFormat takes; text is what stands there without the script. --}}
@props(['value', 'from' => 0, 'locale' => 'en', 'format' => [], 'seconds' => 1.4, 'text' => null])
@php
    if ($text === null) {
        $percent = ($format['style'] ?? '') === 'percent';
        $small = (int) ($format['minimumFractionDigits'] ?? ($percent || is_int($value) ? 0 : strlen(rtrim(substr(strrchr(sprintf('%.3F', $value), '.') ?: '', 1), '0'))));
        $text = number_format($percent ? $value * 100 : $value, $small).($percent ? '%' : '');
    }
@endphp
<span {{ $attributes->class('pd-count')->merge(['data-value' => $value, 'data-from' => $from, 'data-locale' => $locale, 'data-format' => $format ? json_encode($format) : false, 'data-seconds' => $seconds]) }}>
    <span class="pd-sr-only">{{ $text }}</span>
    <span class="pd-count-face" aria-hidden="true">{{ $text }}</span>
</span>
