{{-- Where this page is: <x-pd.breadcrumb :steps="['Stock' => route('stock'), 'Pipe' => null]" />. The last one is the page itself. --}}
@props(['steps', 'label' => 'Breadcrumb'])
<nav {{ $attributes->class('pd-breadcrumb') }} aria-label="{{ $label }}">
    <ol>
        @foreach ($steps as $name => $href)
            <li @if (mb_strlen($name) < 15) data-short @endif>
                @if ($loop->last)
                    <span aria-current="page">{{ $name }}</span>
                @else
                    <x-pd.link quiet :$href>{{ $name }}</x-pd.link>
                @endif
            </li>
        @endforeach
    </ol>
</nav>
