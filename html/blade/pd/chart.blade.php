{{--
  Bars, lines or areas (kind: bar, line, area), drawn by paradise.js from a table of the numbers, which a screen reader reads.
  data is a list of rows, x the key of the names along the bottom, series key => name or key => ['label', 'color'].
--}}
@props(['label', 'data', 'x', 'series', 'kind' => 'bar', 'format' => null, 'height' => 240, 'stacked' => false, 'legend' => false, 'suffix' => null])
@php
    $format ??= fn ($n) => rtrim(rtrim(number_format((float) $n, 3), '0'), '.');
    $series = collect($series)->map(fn ($s) => is_array($s) ? $s : ['label' => $s]);
@endphp
<figure {{ $attributes->class('pd-chart') }} data-kind="{{ $kind }}" data-height="{{ $height }}" @if ($stacked) data-stacked @endif @if ($legend) data-legend @endif @if ($suffix !== null) data-suffix="{{ $suffix }}" @endif>
    <div class="pd-chart-data">
        <table>
            <caption>{{ $label }}</caption>
            <thead>
                <tr>
                    <th scope="col">{{ $x }}</th>
                    @foreach ($series as $one)
                        <th scope="col" @isset($one['color']) data-color="{{ $one['color'] }}" @endisset>{{ $one['label'] }}</th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @foreach ($data as $row)
                    <tr>
                        <th scope="row">{{ data_get($row, $x) }}</th>
                        @foreach ($series->keys() as $key)
                            <td data-value="{{ data_get($row, $key, 0) }}">{{ $format(data_get($row, $key, 0)) }}</td>
                        @endforeach
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</figure>
