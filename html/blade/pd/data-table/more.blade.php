{{-- The button that opens what a row shows under itself. :show="false" leaves the place empty. --}}
@props(['label', 'show' => true])
<td {{ $attributes->class('pd-data-table-pick') }}>@if ($show)<x-pd.button variant="ghost" size="icon-sm" icon="chevron-right" class="pd-row-more" aria-expanded="false" :aria-label="$label" />@endif</td>
