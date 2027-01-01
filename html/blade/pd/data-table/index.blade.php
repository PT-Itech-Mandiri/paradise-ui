{{--
  Rows that sort, can be chosen and come in numbered pages:
  <x-pd.data-table label="Orders" size="10" noun="orders" :count="count($orders)">
    <thead><tr><x-pd.data-table.pick-all /><x-pd.data-table.sort>Order</x-pd.data-table.sort></tr></thead>
    <tbody>@foreach ($orders as $o)<tr><x-pd.data-table.pick name="orders[]" :value="$o->number" /><td>{{ $o->number }}</td></tr>@endforeach</tbody>
  </x-pd.data-table>
  Without size it makes no pages: put your own in <x-slot:foot>, such as {{ $orders->links() }}, and give the heads an href.
--}}
@props(['label', 'size' => null, 'noun' => 'rows', 'count' => null, 'empty' => null, 'foot' => null])
<div {{ $attributes->class('pd-data-table') }} @if ($size) data-size="{{ $size }}" @endif @if ($noun !== 'rows') data-noun="{{ $noun }}" @endif>
    <div class="pd-table-frame">
        <div class="pd-table-box" role="region" aria-label="{{ $label }}" tabindex="0">
            <table class="pd-table" aria-label="{{ $label }}" @if ($count !== null) aria-rowcount="{{ $count + 1 }}" @endif>{{ $slot }}</table>
        </div>
    </div>
    @if ($empty)<div {{ $empty->attributes->class('pd-data-table-empty') }} @if ($count) hidden @endif>{{ $empty }}</div>@endif
    @if ($foot){{ $foot }}@elseif ($size)<div class="pd-pagination"></div>@endif
</div>
