@php
    $orders ??= collect(range(0, 7))->map(fn ($i) => (object) [
        'number' => 'SO-' . (1034 - $i),
        'customer' => ['Acme Refinery', 'Contoso Water', 'Fabrikam Power'][$i % 3],
        'tons' => number_format((($i * 37) % 190) / 10 + 0.4, 1),
        'late' => $i % 5 === 0,
    ]);
@endphp
<x-pd.card flush>
  <x-pd.data-table label="All orders" size="5" noun="orders" :count="count($orders)">
    <thead>
      <tr>
        <x-pd.data-table.pick-all />
        <th scope="col" class="pd-data-table-pick"><span class="pd-sr-only">More</span></th>
        <x-pd.data-table.sort>Order</x-pd.data-table.sort>
        <x-pd.data-table.sort>Customer</x-pd.data-table.sort>
        <x-pd.data-table.sort data-align="end">Tons</x-pd.data-table.sort>
        <th scope="col">State</th>
      </tr>
    </thead>
    <tbody>
      @foreach ($orders as $order)
        <tr @if ($order->number === 'SO-1033') data-selected @endif>
          <x-pd.data-table.pick name="orders[]" :value="$order->number" :checked="$order->number === 'SO-1033'" />
          <x-pd.data-table.more :label="'More of ' . $order->number" :show="$order->late" />
          <td data-nowrap><b>{{ $order->number }}</b></td>
          <td>{{ $order->customer }}</td>
          <td data-align="end" data-nowrap>{{ $order->tons }}</td>
          <td><x-pd.badge :variant="$order->late ? 'destructive' : 'success'">{{ $order->late ? 'Late' : 'On time' }}</x-pd.badge></td>
        </tr>
        @if ($order->late)
          <x-pd.data-table.detail colspan="6">The truck did not leave. Call the driver.</x-pd.data-table.detail>
        @endif
      @endforeach
    </tbody>
  </x-pd.data-table>
</x-pd.card>
