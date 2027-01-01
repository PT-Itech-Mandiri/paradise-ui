{{-- $orders comes from Order::paginate(25). {{ $orders->links() }} shows the same. --}}
<x-pd.pagination :paginator="$orders" noun="orders" />
