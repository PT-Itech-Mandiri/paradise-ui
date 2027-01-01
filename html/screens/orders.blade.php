{{-- Orders: a table that is filtered, sorted and chosen in, with one order beside it, or in a drawer on a phone. --}}
@php
    $states = ['New' => 'neutral', 'Packing' => 'warning', 'On the road' => 'info', 'Delivered' => 'success', 'Late' => 'destructive'];
    $people = ['Mira Gasket', 'Rudi Elbow', 'Tom Valve', 'Ada Flange'];
    // Invented orders of invented customers. Hand the view your own in $orders.
    $orders ??= collect(range(0, 86))->map(function ($i) use ($people) {
        $customers = ['Acme Refinery', 'Northwind Shipyard', 'Contoso Water', 'Fabrikam Power', 'Tailspin Foods', 'Litware Chemical', 'Proseware Mills'];
        $goods = ['Seamless pipe 6 in, SCH 40', 'Weld neck flange 4 in, 150#', 'Butterfly valve 8 in', 'Elbow 90, long radius', 'Stainless pipe 2 in, 304L', 'Spiral gasket 6 in', 'Stud bolt M20', 'Equal tee 3 in'];
        $n = ($i * 7919 + 104729) % 9973;

        return (object) [
            'id' => 'SO-'.(1060 - $i),
            'customer' => $customers[$n % 7],
            'goods' => $goods[intdiv($n, 7) % 8],
            'day' => gmmktime(0, 0, 0, 12, 30, 2026) - (int) floor($i * 0.9) * 86400,
            'tons' => (($n % 190) + 4) / 10,
            'value' => ($n % 870) * 100 + 4200,
            'state' => $i < 4 ? 'New' : ($i < 14 ? ['Packing', 'On the road', 'Late', 'New', 'Packing'][$n % 5] : ['Delivered', 'Delivered', 'On the road', 'Delivered', 'Late'][$n % 5]),
            'by' => $people[($n + $i) % 4],
        ];
    });
    $options = fn (string $any, array $of) => ['any' => $any] + array_combine($of, $of);
@endphp
<x-screen.frame page="orders" title="Orders" :crumbs="['Home' => url('screens/dashboard'), 'Orders' => null]" fill>
    <div class="or-head">
        <div class="pd-page-header">
            <div><h1 class="pd-page-title">Orders</h1></div>
            <div class="pd-actions">
                <x-pd.button variant="outline" icon="download" class="or-export">Export</x-pd.button>
                <x-pd.button icon="plus">New order</x-pd.button>
            </div>
        </div>
        <div class="sc-row">
            <x-pd.input-group type="search" id="order-search" placeholder="Number, customer or goods" aria-label="Search orders">
                <x-slot:before><x-pd.icon name="search" /></x-slot:before>
                <x-slot:button><x-pd.icon-button label="Clear the search" icon="x" size="icon-sm" id="search-clear" hidden /></x-slot:button>
            </x-pd.input-group>
            <span class="or-state">
                <x-pd.icon name="filter" />
                <x-pd.select id="order-state" aria-label="State" value="any" :options="$options('Any state', array_keys($states))" />
            </span>
            <x-pd.select id="order-by" aria-label="Handled by" value="any" :options="$options('Anyone', $people)" />
            <x-pd.tag-list id="order-tags"></x-pd.tag-list>
            <div class="or-chosen" id="chosen" hidden>
                <span class="sc-num" id="chosen-count"></span>
                <x-pd.button variant="secondary" size="sm" icon="truck" id="book-chosen">Book trucks</x-pd.button>
            </div>
        </div>
    </div>
    <div class="pd-resizable or-split" data-orientation="horizontal">
        <div class="pd-resizable-panel or-list" style="--pd-size: 69" data-min="45">
            <x-pd.context-menu id="row-menu" label="Order">
                <x-slot:target class="or-context">
                    <x-pd.data-table label="Orders" size="25" noun="orders" :count="count($orders)" class="or-table" data-rows>
                        <thead>
                            <tr>
                                <x-pd.data-table.pick-all />
                                <x-pd.data-table.sort>Order</x-pd.data-table.sort>
                                <x-pd.data-table.sort>Customer</x-pd.data-table.sort>
                                <x-pd.data-table.sort>Goods</x-pd.data-table.sort>
                                <x-pd.data-table.sort>Ordered</x-pd.data-table.sort>
                                <x-pd.data-table.sort data-align="end">Tons</x-pd.data-table.sort>
                                <x-pd.data-table.sort data-align="end">Value</x-pd.data-table.sort>
                                <x-pd.data-table.sort>State</x-pd.data-table.sort>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($orders as $order)
                                <tr>
                                    <x-pd.data-table.pick name="orders[]" :value="$order->id" />
                                    <td data-nowrap><b data-by="{{ $order->by }}">{{ $order->id }}</b></td>
                                    <td>{{ $order->customer }}</td>
                                    <td><span class="sc-muted">{{ $order->goods }}</span></td>
                                    <td data-nowrap data-sort="{{ $order->day }}">{{ gmdate('j M', $order->day) }}</td>
                                    <td data-nowrap data-align="end">{{ number_format($order->tons, 1) }}</td>
                                    <td data-nowrap data-align="end" data-sort="{{ $order->value }}">${{ number_format($order->value) }}</td>
                                    <td data-sort="{{ array_search($order->state, array_keys($states), true) }}"><x-pd.badge :variant="$states[$order->state]" dot>{{ $order->state }}</x-pd.badge></td>
                                </tr>
                            @endforeach
                        </tbody>
                        <x-slot:empty>
                            <x-pd.empty title="No order fits" picture="rack">
                                Try another word, or fewer filters.
                                <x-slot:action><x-pd.button variant="outline" id="clear-all">Clear the filters</x-pd.button></x-slot:action>
                            </x-pd.empty>
                        </x-slot:empty>
                    </x-pd.data-table>
                </x-slot:target>
                <x-pd.menu.item icon="eye" id="ctx-open">Open</x-pd.menu.item>
                <x-pd.menu.item icon="copy" keys="Ctrl C" id="ctx-copy">Copy the number</x-pd.menu.item>
                <x-pd.menu.line />
                <x-pd.menu.item icon="download">Export this list</x-pd.menu.item>
            </x-pd.context-menu>
        </div>
        <div class="pd-resizable-handle" role="separator" tabindex="0" aria-label="Width of the order" aria-orientation="vertical"></div>
        <div class="pd-resizable-panel or-side" style="--pd-size: 31" data-min="25">
            <div class="or-panel" id="order-panel">
                <div class="or-panel-head">
                    <div class="or-panel-name">
                        <h2 class="or-panel-title" id="p-id">Order</h2>
                        <p class="sc-muted sc-small" id="p-customer"></p>
                    </div>
                    <span class="pd-badge" id="p-state" data-dot></span>
                    <x-pd.icon-button label="Close the order" icon="x" size="icon-sm" id="order-close" />
                </div>
                <div class="or-panel-actions">
                    <x-pd.button id="book" class="or-book"><span class="or-sign"><x-pd.icon name="truck" /></span>Book a truck</x-pd.button>
                    <x-pd.button-group label="Order">
                        <x-pd.icon-button label="Print the delivery note" icon="printer" variant="outline" />
                        <x-pd.menu id="order-more" size="icon" icon="dots" aria-label="More actions" label="">
                            <x-pd.menu.item icon="copy">Order the same again</x-pd.menu.item>
                            <x-pd.menu.line />
                            <x-pd.menu.item icon="trash" danger commandfor="order-delete" command="show-modal">Delete order</x-pd.menu.item>
                        </x-pd.menu>
                    </x-pd.button-group>
                </div>
                <x-pd.tabs id="order" label="Parts of the order" :tabs="['facts' => 'Facts', 'way' => 'On its way', 'talk' => 'Remarks']">
                    <x-pd.tabs.panel name="facts">
                        <dl class="pd-description-list">
                            <div><dt>Goods</dt><dd><span id="p-goods"></span></dd></div>
                            <div><dt>Ordered</dt><dd><span id="p-day"></span></dd></div>
                            <div><dt>Weight</dt><dd><span id="p-tons"></span></dd></div>
                            <div><dt>Value</dt><dd><span id="p-value"></span></dd></div>
                            <div><dt>Handled by</dt><dd><span class="or-by" id="p-by"></span></dd></div>
                        </dl>
                        <x-pd.separator label="Papers" />
                        <div class="sc-col or-papers">
                            <x-pd.file-item name="SO-0000-packing-list.pdf" :size="184000" :href="url('screens/orders')" id="p-list" />
                            <x-pd.file-item name="mill-certificate.pdf" :size="2410000" note="Heat 77A120" :href="url('screens/orders')" />
                        </div>
                    </x-pd.tabs.panel>
                    <x-pd.tabs.panel name="way">
                        <x-pd.timeline>
                            <x-pd.timeline.item title="Order confirmed" time=" " id="w-confirmed" />
                            <x-pd.timeline.item title="Packed" time="Warehouse 2" id="w-packed" />
                            <x-pd.timeline.item title="On the road" id="w-road" />
                            <x-pd.timeline.item title="Signed for" id="w-signed" />
                        </x-pd.timeline>
                    </x-pd.tabs.panel>
                    <x-pd.tabs.panel name="talk">
                        <x-pd.comment name="Rudi Elbow" role="Warehouse" time="2 hours ago">The end caps are on. Two pipes have a scratch, photos are with the papers.</x-pd.comment>
                    </x-pd.tabs.panel>
                </x-pd.tabs>
            </div>
        </div>
    </div>
    <dialog class="pd-drawer" id="order-drawer" data-side="bottom" closedby="any" aria-label="Order" wire:ignore.self>
        <div class="pd-drawer-body" id="order-drawer-body"></div>
    </dialog>
    <x-pd.alert-dialog id="order-delete" title="Delete this order?" action="Delete order" danger icon="trash">Its papers and remarks go with it. This cannot be undone.</x-pd.alert-dialog>
</x-screen.frame>
