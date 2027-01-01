@php $states = ['open' => ['Open', 'info'], 'packed' => ['Packed', 'warning'], 'sent' => ['Sent', 'success'], 'late' => ['Late', 'destructive']]; @endphp
<main class="page">
    <div class="pd-page-header">
        <div>
            <h1 class="pd-page-title">Orders</h1>
            <p class="pd-page-note">Invented for this example</p>
        </div>
        <div class="pd-actions">
            <x-pd.menu id="actions" label="Actions">
                <x-pd.menu.item icon="printer" keys="Ctrl P" onclick="print()">Print the list</x-pd.menu.item>
                <x-pd.menu.item icon="download" wire:click="csv">Download as CSV</x-pd.menu.item>
                <x-pd.menu.line />
                <x-pd.menu.item icon="trash" danger wire:click="removeSent">Remove sent orders</x-pd.menu.item>
            </x-pd.menu>
            <x-pd.button icon="plus" commandfor="new-order" command="show-modal">New order</x-pd.button>
        </div>
    </div>

    <div class="columns">
        <x-pd.card title="Latest orders" :text="$count.' orders, '.number_format($sum, 1).' tons'" flush>
            <x-pd.tabs id="orders" label="Which orders" :tabs="['all' => 'All', 'open' => 'Open', 'late' => 'Late']" class="orders">
                @foreach ($lists as $name => $rows)
                    <x-pd.tabs.panel :$name wire:key="{{ $name }}">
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
                                    <tr wire:key="{{ $name }}-{{ $o['id'] }}">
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

        <x-pd.card title="New customer" as="form" wire:submit="saveCustomer" novalidate>
            <div class="fields">
                <x-pd.input wire:model="company" label="Company" autocomplete="organization" />
                <x-pd.input wire:model="mail" type="email" label="Mail" help="Invoices go here" placeholder="name@example.com" />
                <x-pd.select wire:model="terms" label="Payment" placeholder="Choose one" :options="$payment" />
            </div>
            <x-slot:footer>
                <span class="pd-space"></span>
                <x-pd.button variant="ghost" wire:click="clearCustomer">Clear</x-pd.button>
                <x-pd.button type="submit">Save customer</x-pd.button>
            </x-slot:footer>
        </x-pd.card>
    </div>

    <x-pd.dialog id="new-order" title="New order" text="It is due in two weeks. You can change that later." form wire:submit="saveOrder">
        <div class="fields">
            <x-pd.input wire:model="customer" label="Customer" wrong="Write who it is for" reserve required autocomplete="off" />
            <x-pd.input wire:model="tons" type="number" label="Weight in tons" wrong="Write a number between 0.1 and 500" reserve required min="0.1" max="500" step="0.1" />
        </div>
        <x-slot:footer>
            <x-pd.button variant="outline" commandfor="new-order" command="close">Cancel</x-pd.button>
            <x-pd.button type="submit">Save order</x-pd.button>
        </x-slot:footer>
    </x-pd.dialog>
</main>
