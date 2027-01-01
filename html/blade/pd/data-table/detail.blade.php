{{-- The row under a row, right after it. colspan is the number of columns. --}}
@props(['colspan'])
<tr {{ $attributes->class('pd-row-detail') }}>
    <td colspan="{{ $colspan }}">
        <div class="pd-row-detail-fold"><div class="pd-row-detail-inside">{{ $slot }}</div></div>
    </td>
</tr>
