{{-- Takes every filter away. The keys go on at the add button. --}}
<x-pd.button variant="ghost" size="sm" {{ $attributes->class('pd-filter-clear') }}>{{ $slot->isEmpty() ? 'Clear all' : $slot }}</x-pd.button>
