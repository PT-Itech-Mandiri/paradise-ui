{{-- Dashboard: the numbers of the month, what is due, and the work of the week, with tiles, counts and cards to move. --}}
@php
    // Invented numbers of an invented company. Hand the view your own.
    $months ??= [
        ['month' => 'Jul', 'pipe' => 412, 'fittings' => 238, 'valves' => 121],
        ['month' => 'Aug', 'pipe' => 446, 'fittings' => 251, 'valves' => 134],
        ['month' => 'Sep', 'pipe' => 398, 'fittings' => 262, 'valves' => 129],
        ['month' => 'Oct', 'pipe' => 473, 'fittings' => 274, 'valves' => 152],
        ['month' => 'Nov', 'pipe' => 521, 'fittings' => 268, 'valves' => 149],
        ['month' => 'Dec', 'pipe' => 548, 'fittings' => 301, 'valves' => 171],
    ];
    $weeks ??= collect([[34, 12], [41, 15], [38, 17], [47, 16], [44, 21], [52, 23], [49, 26]])
        ->map(fn ($w, $i) => ['week' => 'W'.(45 + $i), 'asked' => $w[0], 'won' => $w[1]])->all();
    $yard ??= [
        ['day' => 'Mon', 'in' => 42, 'out' => 36],
        ['day' => 'Tue', 'in' => 35, 'out' => 48],
        ['day' => 'Wed', 'in' => 58, 'out' => 44],
        ['day' => 'Thu', 'in' => 47, 'out' => 61],
        ['day' => 'Fri', 'in' => 39, 'out' => 57],
        ['day' => 'Sat', 'in' => 18, 'out' => 22],
    ];
    $groups ??= ['Pipe' => 548, 'Fittings' => 301, 'Valves' => 171, 'Gaskets and bolts' => 64];
    $states = ['Late' => 'destructive', 'Packing' => 'warning', 'On the road' => 'info', 'Delivered' => 'success'];
    $due ??= [
        ['SO-1042', 'Acme Refinery', 'Seamless pipe 6 in, SCH 40', '28 Dec', 12.4, 'Late'],
        ['SO-1047', 'Northwind Shipyard', 'Weld neck flange, 150#', '30 Dec', 3.1, 'Packing'],
        ['SO-1051', 'Contoso Water', 'Butterfly valve 8 in', '30 Dec', 1.8, 'On the road'],
        ['SO-1053', 'Fabrikam Power', 'Elbow 90, long radius', '2 Jan', 4.6, 'Packing'],
        ['SO-1038', 'Tailspin Foods', 'Stainless pipe 2 in, 304L', '27 Dec', 0.9, 'Delivered'],
    ];
    $racks ??= [
        ['Rack A, pipe to 4 in', 64, 'success'],
        ['Rack B, pipe over 4 in', 91, 'destructive'],
        ['Rack C, fittings', 78, 'warning'],
        ['Yard, plate and beam', 43, 'success'],
    ];
    $stats ??= [
        ['Sold in December', '1,084', 't', 8, true, 'on November', 'Rising since September', [771, 831, 789, 899, 938, 1084], null],
        ['Open quotations', '49', null, -6, false, 'on last week', '52, now 49', [34, 41, 38, 47, 44, 52, 49], 'var(--chart-2)'],
        ['Delivered on time', '94', '%', 3, true, 'on November', 'Rising to 94 percent', [88, 90, 87, 91, 91, 94], 'var(--chart-3)'],
        ['Days to pay', '37', null, -4, true, 'on November', 'Falling to 37 days', [44, 43, 45, 41, 41, 37], 'var(--chart-4)'],
    ];
    $board ??= [
        ['pick', 'To pick', null, [['SO-1053', 'Acme Refinery'], ['SO-1054', 'Contoso Water']]],
        ['pack', 'Packing', 3, [['SO-1048', 'Fabrikam Power']]],
        ['road', 'On the road', null, [['SO-1051', 'Tailspin Foods']]],
    ];
    $counts ??= [['id' => 'p6', 'item' => 'Pipe 6 in', 'count' => 42], ['id' => 'f4', 'item' => 'Flange 4 in', 'count' => 260], ['id' => 'v8', 'item' => 'Valve 8 in', 'count' => 14]];
    $tons = fn ($n) => rtrim(rtrim(number_format((float) $n, 3), '0'), '.').' t';
@endphp
<x-screen.frame play page="dashboard" title="Home" :crumbs="['Home' => null]">
    <div class="pd-page-header">
        <div>
            <h1 class="pd-page-title">Good morning, Mira</h1>
            <div class="pd-page-note">Five orders are due before the holidays.</div>
        </div>
        <div class="pd-actions">
            {{-- The markup of the range picker: x-pd.date-picker prints a piece of its own code with `range`. --}}
            <div class="pd-date db-dates" data-range data-presets="7,30,90">
                @foreach (['from' => '2026-07-01', 'to' => '2026-12-31'] as $end => $day)
                    <input class="pd-input" type="date" name="range[{{ $end }}]" value="{{ $day }}" aria-label="Dates, {{ $end }}">
                @endforeach
            </div>
            <x-pd.button variant="outline" icon="download" id="db-report">Report</x-pd.button>
            <x-pd.button icon="plus" :href="url('screens/quotation')">New quotation</x-pd.button>
        </div>
    </div>
    <x-pd.alert title="Rack B is nearly full" variant="warning" dismiss>41 tons of 6 inch pipe arrive on Friday. <x-pd.link :href="url('screens/product')">Find room for them</x-pd.link></x-pd.alert>
    <div class="db-stats">
        @foreach ($stats as [$label, $value, $unit, $change, $good, $note, $line, $values, $color])
            <x-pd.stat :$label :$value :$unit :$change :$good :$note>
                <x-pd.sparkline :label="$line" :$values :$color class="db-spark" />
            </x-pd.stat>
        @endforeach
    </div>
    <div class="db-row">
        <x-pd.card title="Tons sold" class="db-sold">
            <x-slot:actions>
                <x-pd.segmented-control name="view" label="Show tons sold by" size="sm" id="db-view" value="months" :options="['months' => 'Months', 'groups' => 'Groups']" />
            </x-slot:actions>
            <div id="db-months">
                <x-pd.chart label="Tons sold in each month by group" :data="$months" x="month" :series="['pipe' => 'Pipe', 'fittings' => 'Fittings', 'valves' => 'Valves']" :format="$tons" stacked suffix=" t" />
            </div>
            <div id="db-groups" class="db-donut" hidden>
                <x-pd.donut-chart label="Tons sold in December by group" :parts="$groups" total-label="in December" :format="$tons" />
            </div>
        </x-pd.card>
        <x-pd.card title="Room in the warehouse" class="db-room">
            <x-slot:actions><x-pd.button variant="ghost" size="sm" id="db-count">Count again</x-pd.button></x-slot:actions>
            @foreach ($racks as [$label, $value, $tone])
                <div class="db-rack">
                    <x-pd.meter :$label :$value :$tone />
                    <span class="pd-skeleton" style="height:2.25rem" aria-hidden="true" hidden></span>
                </div>
            @endforeach
            <x-pd.progress label="Year count, 312 of 480 shelves" :value="65" class="db-year" />
        </x-pd.card>
    </div>
    <div class="db-row">
        <x-pd.card title="Due soon" flush>
            <x-slot:actions><x-pd.link :href="url('screens/orders')" class="db-all">All orders</x-pd.link></x-slot:actions>
            <x-pd.table label="Orders that are due soon" class="db-due">
                <thead>
                    <tr>
                        <th scope="col">Order</th>
                        <th scope="col">Customer</th>
                        <th scope="col">Goods</th>
                        <th scope="col" data-align="end">Tons</th>
                        <th scope="col">Due</th>
                        <th scope="col">State</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($due as [$id, $customer, $goods, $day, $weight, $state])
                        <tr>
                            <td data-nowrap><b>{{ $id }}</b></td>
                            <td>{{ $customer }}</td>
                            <td><span class="sc-muted">{{ $goods }}</span></td>
                            <td data-align="end" data-nowrap>{{ number_format($weight, 1) }}</td>
                            <td data-nowrap>{{ $day }}</td>
                            <td><x-pd.badge :variant="$states[$state]" dot>{{ $state }}</x-pd.badge></td>
                        </tr>
                    @endforeach
                </tbody>
            </x-pd.table>
        </x-pd.card>
        <x-pd.card title="Today">
            <x-pd.timeline>
                <x-pd.timeline.item title="SO-1051 left for Contoso Water" time="09:40" icon="truck" tone="success">2 pallets, truck 7</x-pd.timeline.item>
                <x-pd.timeline.item title="Quotation QT-338 accepted" time="09:12" icon="file-invoice" tone="primary" />
                <x-pd.timeline.item title="8 gaskets missing in SO-1047" time="08:55" icon="package" tone="warning" />
                <x-pd.timeline.item title="Tom Valve joined the team" time="08:30" icon="user-plus" />
            </x-pd.timeline>
        </x-pd.card>
    </div>
    <div class="db-two">
        <x-pd.card title="Quotations asked and won">
            <x-pd.chart kind="line" label="Quotations asked and won in each week" :data="$weeks" x="week" :height="200" :series="['asked' => 'Asked', 'won' => 'Won']" />
        </x-pd.card>
        <x-pd.card title="In and out of the yard">
            <x-pd.chart kind="area" label="Tons in and out of the yard in each day of this week" :data="$yard" x="day" :height="200" :format="$tons" suffix=" t" :series="['in' => ['label' => 'In', 'color' => 'var(--chart-3)'], 'out' => ['label' => 'Out', 'color' => 'var(--chart-2)']]" />
        </x-pd.card>
    </div>
    <x-pd.bento label="Goods and counts" sortable>
        <x-pd.bento.tile id="goods" label="Tons by goods" :cols="2">
            <h2 class="db-tile-title">Tons by goods</h2>
            <x-pd.rank-bars label="Tons by goods in December" :items="$groups" :format="$tons" />
        </x-pd.bento.tile>
        <x-pd.bento.tile id="counts" label="Counts to check" :cols="2">
            <h2 class="db-tile-title">Counts to check</h2>
            <x-pd.editable-table label="Counts to check" :rows="$counts" :columns="['item' => 'Item', 'count' => ['head' => 'Count', 'edit' => true, 'type' => 'number', 'align' => 'end']]" />
        </x-pd.bento.tile>
    </x-pd.bento>
    <x-pd.card title="Work of this week">
        <x-pd.kanban label="Orders of this week">
            @foreach ($board as [$column, $name, $limit, $cards])
                <x-pd.kanban.column :key="$column" :title="$name" :$limit>
                    @foreach ($cards as [$id, $customer])
                        <x-pd.kanban.card :$id :label="$id">
                            <p class="db-job">{{ $id }}</p>
                            <p class="db-job-who">{{ $customer }}</p>
                        </x-pd.kanban.card>
                    @endforeach
                </x-pd.kanban.column>
            @endforeach
        </x-pd.kanban>
    </x-pd.card>
</x-screen.frame>
