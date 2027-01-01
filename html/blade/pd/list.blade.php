{{-- Rows with a line between them: <x-pd.list aria-label="Orders"> <x-pd.list-row title="..." /> </x-pd.list> --}}
<ul {{ $attributes->class('pd-list') }}>{{ $slot }}</ul>
