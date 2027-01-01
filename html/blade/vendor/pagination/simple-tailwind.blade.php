{{-- What {{ $orders->links() }} shows, without a line in a provider. links(data: ['noun' => 'orders']) says what is counted. --}}
<x-pd.pagination :paginator="$paginator" :noun="$noun ?? 'rows'" />
