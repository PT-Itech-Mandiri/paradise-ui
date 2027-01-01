{{--
  <x-pd.button data-pd-lightbox="rings" commandfor="rings" command="show-modal">Open</x-pd.button>
  <x-pd.lightbox id="rings" label="Drawings" :items="$items" loop />
  An item is ['src', 'alt'] and may have 'type' => 'video', 'caption', 'poster' and 'name'. Without items the triggers say
  what there is.
--}}
@props(['id', 'items' => null, 'label' => 'Media viewer', 'loop' => false])
@php
    $safe = static fn (string $url) => preg_match('~^(javascript|vbscript):|^data:(?!image/|audio/|video/)~i', preg_replace('/[\x00-\x20\x7f]+/', '', $url)) ? '#' : $url;
@endphp
<dialog {{ $attributes->class('pd-dialog pd-lightbox')->merge(['id' => $id, 'closedby' => 'any', 'aria-label' => $label]) }} @if ($loop) data-loop @endif>
    @if ($items !== null)
        <ul class="pd-lightbox-items">
            @foreach ($items as $item)
                <li>
                    <a @if (($item['type'] ?? null) === 'video') data-type="video" @endif @isset($item['name']) data-name="{{ $item['name'] }}" @endisset href="{{ $safe($item['src']) }}" @isset($item['poster']) data-poster="{{ $safe($item['poster']) }}" @endisset>{{ $item['alt'] }}</a>
                    @isset($item['caption'])<p>{{ $item['caption'] }}</p>@endisset
                </li>
            @endforeach
        </ul>
    @endif
</dialog>
