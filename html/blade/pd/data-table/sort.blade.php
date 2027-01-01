{{-- A head that sorts. With href it asks the server, and sorted says "ascending" or "descending". --}}
@props(['href' => null, 'sorted' => 'none'])
<th {{ $attributes->merge(['scope' => 'col', 'aria-sort' => $sorted]) }}>
    @if ($href)
        <a class="pd-sort" href="{{ $href }}">{{ $slot }}<x-pd.icon name="arrows-sort" /></a>
    @else
        <button type="button" class="pd-sort">{{ $slot }}<x-pd.icon name="arrows-sort" /></button>
    @endif
</th>
