{{-- The same in a Livewire component with WithPagination: the next page comes without loading anew. --}}
<x-pd.pagination :paginator="$paginator" :noun="$noun ?? 'rows'" live />
