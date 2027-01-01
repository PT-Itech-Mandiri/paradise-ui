{{-- A bar of icons that grow under the pointer. Items are ['id', 'label', 'icon', 'href']. Without href it is a button and sends pd:change. --}}
@props(['label', 'items', 'current' => null, 'size' => 46, 'most' => 1.55])
<nav {{ $attributes->class('pd-dock') }} aria-label="{{ $label }}" style="--size: {{ $size }}px; --most: {{ $most }}" data-most="{{ $most }}">
    <ul>
        @foreach ($items as $it)
            <li data-id="{{ $it['id'] }}">
                @php $tag = isset($it['href']) ? 'a' : 'button'; @endphp
                <{{ $tag }} class="pd-dock-item" @if ($it['id'] === $current) aria-current="page" @endif @if (isset($it['href'])) href="{{ $it['href'] }}" @else type="button" @endif>
                    <x-pd.icon :name="$it['icon']" /><span class="pd-dock-word">{{ $it['label'] }}</span>
                </{{ $tag }}>
            </li>
        @endforeach
    </ul>
</nav>
