{{--
  A table to work in: <x-pd.editable-table label="Count" :rows="$lines" name="lines" :columns="['item' => 'Item', 'count' =>
  ['head' => 'Count', 'edit' => true, 'type' => 'number', 'align' => 'end']]" :groups="['yard' => 'Yard']" group="zone" />.
  name="lines" sends lines[row][column] for every cell to edit. A column may have cell => fn ($row) => for what is shown.
--}}
@props(['label', 'columns', 'rows', 'key' => 'id', 'rowName' => null, 'groups' => [], 'group' => 'group', 'regroup' => true, 'reorder' => true, 'size' => null, 'name' => null])
@php
    $rowName ??= array_key_first($columns);
    $columns = array_map(fn ($c) => is_array($c) ? $c : ['head' => $c], $columns);
    $lanes = $groups ? array_fill_keys(array_keys($groups), []) : ['rows' => []];
    foreach ($rows as $row) {
        $in = $groups ? (string) data_get($row, $group) : 'rows';
        $lanes[isset($lanes[$in]) ? $in : 'other'][] = $row;
    }
@endphp
<div {{ $attributes->class('pd-editable') }} @if ($reorder) data-reorder @endif @if (! $regroup) data-keep-groups @endif @if ($size) data-size="{{ $size }}" @endif @if ($name) data-name="{{ $name }}" @endif>
    <div class="pd-table-frame">
        <div class="pd-table-box" role="region" aria-label="{{ $label }}" tabindex="0">
            <table class="pd-table" aria-label="{{ $label }}">
                <thead>
                    <tr>
                        @foreach ($columns as $c)
                            <th scope="col" @if (! empty($c['align'])) data-align="{{ $c['align'] }}" @endif>{{ $c['head'] }}</th>
                        @endforeach
                    </tr>
                </thead>
                @foreach ($lanes as $lane => $inside)
                    @php($title = $groups ? ($groups[$lane] ?? 'Other') : null)
                    <tbody data-sort-lane="{{ $lane }}" @if ($title !== null) data-lane-name="{{ $title }}" @endif>
                        @if ($title !== null)
                            <tr class="pd-editable-group"><th scope="colgroup" colspan="{{ count($columns) }}"><span>{{ $title }} <span class="pd-editable-count">({{ count($inside) }})</span></span></th></tr>
                        @endif
                        @foreach ($inside as $row)
                            @php([$id, $called] = [(string) data_get($row, $key), (string) data_get($row, $rowName)])
                            <tr data-sort-item="{{ $id }}" data-name="{{ $called }}">
                                @foreach ($columns as $column => $c)
                                    @php([$value, $custom, $wraps] = [(string) data_get($row, $column), isset($c['cell']) ? $c['cell']($row) : null, $loop->first && ($reorder || ($name && $groups))])
                                    <td @if (! empty($c['align'])) data-align="{{ $c['align'] }}" @endif>
                                        @if ($wraps)<span class="pd-editable-first">@if ($reorder)<x-pd.grip :label="$called" />@endif @endif
                                        @if (! empty($c['edit']))
                                            <span class="pd-cell">@if ($custom !== null)<button class="pd-cell-button" type="button">{{ $custom }}</button>@endif<input class="pd-cell-input" type="text" @if ($name) name="{{ $name }}[{{ $id }}][{{ $column }}]" @endif value="{{ $value }}" size="{{ max(4, min(16, mb_strlen($value))) }}" @if (($c['type'] ?? '') === 'number') inputmode="decimal" data-type="number" @endif data-column="{{ $column }}" aria-label="{{ $c['head'] }} of {{ $called }}" @if ($custom !== null) hidden @endif></span>
                                        @else
                                            {{ $custom ?? $value }}
                                        @endif
                                        @if ($wraps)@if ($name && $groups)<input type="hidden" name="{{ $name }}[{{ $id }}][{{ $group }}]" value="{{ $lane }}" data-sort-input="group">@endif</span>@endif
                                    </td>
                                @endforeach
                            </tr>
                        @endforeach
                        @if (! count($inside))
                            <tr class="pd-editable-empty"><td colspan="{{ count($columns) }}">No rows</td></tr>
                        @endif
                    </tbody>
                @endforeach
            </table>
        </div>
    </div>
</div>
