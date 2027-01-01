{{-- The head over the checkboxes: it chooses every row of this page. --}}
<th {{ $attributes->class('pd-data-table-pick')->merge(['scope' => 'col']) }}><input type="checkbox" class="pd-checkbox pd-row-all" aria-label="Choose all rows on this page"></th>
