{{--
  Numbered pages: <x-pd.pagination :paginator="$orders" noun="orders" />, or {{ $orders->links() }}, which uses it as well.
  paginate() knows how many there are. simplePaginate() and cursorPaginate() do not, so they only get the arrows.
  In a Livewire component with WithPagination it asks for the page without loading anew.
--}}
@props(['paginator', 'noun' => 'rows', 'label' => 'Pages', 'live' => null])
@php
    $counted = $paginator instanceof Illuminate\Contracts\Pagination\LengthAwarePaginator;
    $page = $counted ? $paginator->currentPage() : 1;
    $pages = $counted ? $paginator->lastPage() : 1;
    $total = $counted ? $paginator->total() : null;
    $name = method_exists($paginator, 'getPageName') ? $paginator->getPageName() : 'page';
    $first = ($page - 1) * ($counted ? $paginator->perPage() : 0) + 1;
    $last = $counted ? min($page * $paginator->perPage(), $total) : 0;
    // Always as many places, so the arrows stay under the mouse. null is a gap.
    $numbers = match (true) {
        ! $counted => [],
        $pages <= 7 => range(1, max(1, $pages)),
        $page <= 4 => [1, 2, 3, 4, 5, null, $pages],
        $page >= $pages - 3 => [1, null, ...range($pages - 4, $pages)],
        default => [1, null, $page - 1, $page, $page + 1, null, $pages],
    };
    $part = $live === null && class_exists(Livewire\Livewire::class) ? Livewire\Livewire::current() : null;
    $live ??= $part && in_array(Livewire\WithPagination::class, class_uses_recursive($part), true);
    $go = fn (string $do, ?string $href) => new Illuminate\View\ComponentAttributeBag(match (true) {
        $href === null => ['aria-disabled' => 'true'],
        $live => ['wire:click' => $do],
        default => ['href' => $href],
    });
    $back = $go("previousPage('$name')", $paginator->previousPageUrl());
    $next = $go("nextPage('$name')", $paginator->nextPageUrl());
    $to = fn (int $n) => $go("gotoPage($n, '$name')", $paginator->url($n));
@endphp
<div {{ $attributes->class('pd-pagination') }}>
    <span class="pd-pagination-count">
        @if ($total === 0)
            No {{ $noun }}
        @elseif ($counted)
            {{ number_format($first) }}–{{ number_format($last) }} of {{ number_format($total) }} {{ $total === 1 ? Str::singular($noun) : $noun }}
        @endif
    </span>
    <nav class="pd-pages" aria-label="{{ $label }}">
        <x-pd.button variant="ghost" size="icon-sm" icon="chevron-left" aria-label="Previous page" :attributes="$back" />
        @foreach ($numbers as $n)
            @if ($n === null)
                <span class="pd-page-gap" aria-hidden="true">…</span>
            @elseif ($n === $page)
                <x-pd.button variant="ghost" size="sm" class="pd-page" aria-label="Page {{ $n }}" aria-current="page" :attributes="$to($n)">{{ $n }}</x-pd.button>
            @else
                <x-pd.button variant="ghost" size="sm" class="pd-page" aria-label="Page {{ $n }}" :attributes="$to($n)">{{ $n }}</x-pd.button>
            @endif
        @endforeach
        @if ($counted)<span class="pd-page-count">of {{ $pages }}</span>@endif
        <x-pd.button variant="ghost" size="icon-sm" icon="chevron-right" aria-label="Next page" :attributes="$next" />
    </nav>
</div>
