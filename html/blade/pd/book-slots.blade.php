{{-- Places on a page in columns and rows. A null in places stays empty and is drawn with its number from start. --}}
@props(['places' => [], 'columns' => 2, 'rows' => 2, 'ratio' => 5 / 7, 'start' => 1, 'emptyLabel' => 'Empty place '])
<ul {{ $attributes->class('pd-book-slots') }} style="--cols: {{ (int) $columns }}; --rows: {{ (int) $rows }}; --ratio: {{ (float) $ratio }}">
    @for ($i = 0; $i < $columns * $rows; $i++)
        <li>@if (($places[$i] ?? null) !== null){{ $places[$i] }}@else<span class="pd-book-empty"><span class="pd-sr-only">{{ $emptyLabel }}</span>{{ $start + $i }}</span>@endif</li>
    @endfor
</ul>
