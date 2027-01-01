<x-pd.table label="Orders">
  <thead>
    <tr><th>Order</th><th>Customer</th><th data-align="end">Tons</th><th>State</th></tr>
  </thead>
  <tbody>
    @foreach ($orders as $order)
      <tr>
        <td data-nowrap>{{ $order->number }}</td>
        <td>{{ $order->customer }}</td>
        <td data-align="end">{{ $order->tons }}</td>
        <td><x-pd.badge :variant="$order->late ? 'warning' : 'info'" dot>{{ $order->late ? 'Packed' : 'Open' }}</x-pd.badge></td>
      </tr>
    @endforeach
  </tbody>
</x-pd.table>
