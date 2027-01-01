@php
    $states = ['open' => ['Open', 'info'], 'packed' => ['Packed', 'warning'], 'sent' => ['Sent', 'success'], 'late' => ['Late', 'destructive']];
    $styles = ['lobby' => 'Lobby', 'steel' => 'Steel', 'outline' => 'Outline', 'pop' => 'Pop', 'console' => 'Console', 'linen' => 'Linen', 'foundry' => 'Foundry', 'brand' => 'Brand'];
@endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}"{{dark}} data-style="{{style}}" data-accent="{{accent}}"{{densityAttr}}>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Orders</title>
    <x-pd.head />
    <link rel="stylesheet" href="{{ asset('style.css') }}">
</head>
<body>
    <header class="pd-top-bar">
        <b class="brand">{{title}}</b>
        <span class="pd-space"></span>
        <x-pd.select :options="$styles" size="sm" class="look" data-pd-look="style" aria-label="Style" />
        <x-pd.button variant="ghost" size="icon-sm" icon="mode" data-pd-look="mode" aria-label="Dark" />
    </header>

    <main class="page">
        <div class="pd-page-header">
            <div>
                <h1 class="pd-page-title">Orders</h1>
                <p class="pd-page-note">Invented for this example</p>
            </div>
            <div class="pd-actions">
                <x-pd.menu id="actions" label="Actions">
                    <x-pd.menu.item icon="printer" keys="Ctrl P" onclick="print()">Print the list</x-pd.menu.item>
                    <x-pd.menu.item icon="download" :href="route('orders.csv')" download>Download as CSV</x-pd.menu.item>
                    <x-pd.menu.line />
                    <x-pd.menu.item icon="trash" danger type="submit" form="clear">Remove sent orders</x-pd.menu.item>
                </x-pd.menu>
                <x-pd.button icon="plus" commandfor="new-order" command="show-modal">New order</x-pd.button>
            </div>
        </div>
        <form id="clear" method="post" action="{{ route('orders.clear') }}" hidden>@csrf @method('delete')</form>

        <div class="columns">
            <x-pd.card title="Latest orders" :text="$count.' orders, '.number_format($tons, 1).' tons'" flush>
                <x-pd.tabs id="orders" label="Which orders" :tabs="['all' => 'All', 'open' => 'Open', 'late' => 'Late']" :selected="collect(['open', 'late'])->first(fn ($t) => request()->has($t))" class="orders">
                    @foreach ($lists as $name => $rows)
                        <x-pd.tabs.panel :$name>
                            <x-pd.table label="Orders">
                                <thead>
                                    <tr>
                                        <th scope="col">Order</th>
                                        <th scope="col">Customer</th>
                                        <th scope="col" data-align="end">Tons</th>
                                        <th scope="col">Due</th>
                                        <th scope="col">State</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach ($rows as $o)
                                        <tr>
                                            <td><b>{{ $o['id'] }}</b></td>
                                            <td>{{ $o['customer'] }}</td>
                                            <td data-align="end">{{ number_format($o['tons'], 1) }}</td>
                                            <td>{{ date('j M Y', strtotime($o['due'])) }}</td>
                                            <td><x-pd.badge dot :variant="$states[$o['state']][1]">{{ $states[$o['state']][0] }}</x-pd.badge></td>
                                        </tr>
                                    @endforeach
                                </tbody>
                            </x-pd.table>
                            @if ($rows->hasPages())<x-pd.pagination class="pages" :paginator="$rows" noun="orders" />@endif
                        </x-pd.tabs.panel>
                    @endforeach
                </x-pd.tabs>
            </x-pd.card>

            <x-pd.card title="New customer" as="form" method="post" :action="route('customers.store')" novalidate>
                @csrf
                <div class="fields">
                    <x-pd.input name="company" label="Company" autocomplete="organization" />
                    <x-pd.input name="mail" type="email" label="Mail" help="Invoices go here" placeholder="name@example.com" />
                    <x-pd.select name="terms" label="Payment" placeholder="Choose one" :options="$terms" />
                </div>
                <x-slot:footer>
                    <span class="pd-space"></span>
                    <x-pd.button variant="ghost" :href="route('orders')">Clear</x-pd.button>
                    <x-pd.button type="submit">Save customer</x-pd.button>
                </x-slot:footer>
            </x-pd.card>
        </div>
    </main>

    <x-pd.dialog id="new-order" title="New order" text="It is due in two weeks. You can change that later."
        form method="post" :action="route('orders.store')" :open="$errors->order->isNotEmpty()">
        <div class="fields">
            <x-pd.input name="customer" bag="order" label="Customer" wrong="Write who it is for" reserve required autocomplete="off" />
            <x-pd.input name="tons" bag="order" type="number" label="Weight in tons" wrong="Write a number between 0.1 and 500" reserve required min="0.1" max="500" step="0.1" />
        </div>
        <x-slot:footer>
            <x-pd.button variant="outline" commandfor="new-order" command="close">Cancel</x-pd.button>
            <x-pd.button type="submit">Save order</x-pd.button>
        </x-slot:footer>
    </x-pd.dialog>
    @if (session('saved'))<x-pd.toast>{{ session('saved') }}</x-pd.toast>@endif
</body>
</html>
