{{--
  <x-pd.gallery label="Drawings" :items="$items" :size="8" noun="drawings" />
  An item is ['src', 'alt'] and may have 'type' => 'video', 'caption', 'poster', 'thumb' and 'name'. size gives numbered pages.
--}}
@props(['label', 'items', 'size' => null, 'noun' => 'items', 'id' => null])
@php
    $safe = static fn (string $url) => preg_match('~^(javascript|vbscript):|^data:(?!image/|audio/|video/)~i', preg_replace('/[\x00-\x20\x7f]+/', '', $url)) ? '#' : $url;
    $id ??= 'gallery-'.(trim(preg_replace('/[^a-z0-9]+/i', '-', $label), '-') ?: 'field');
@endphp
<div {{ $attributes->class('pd-gallery') }} @if ($size) data-size="{{ $size }}" @endif @if ($noun !== 'items') data-noun="{{ $noun }}" @endif>
    <ul class="pd-gallery-grid" aria-label="{{ $label }}">
        @foreach (array_values($items) as $i => $item)
            @php
                $video = ($item['type'] ?? null) === 'video';
                $still = $item['thumb'] ?? ($video ? $item['poster'] ?? null : $item['src']);
            @endphp
            <li>
                <a class="pd-gallery-tile" data-pd-lightbox="{{ $id }}" data-index="{{ $i }}" @if ($video) data-type="video" @endif data-alt="{{ $item['alt'] }}" @isset($item['caption']) data-caption="{{ $item['caption'] }}" @endisset @isset($item['name']) data-name="{{ $item['name'] }}" @endisset aria-label="{{ $video ? 'Play' : 'Open' }} {{ $item['alt'] }}" href="{{ $safe($item['src']) }}" @isset($item['poster']) data-poster="{{ $safe($item['poster']) }}" @endisset>
                    @if ($still === null)
                        <video src="{{ $safe($item['src']) }}" muted playsinline preload="metadata" aria-hidden="true" tabindex="-1"></video>
                    @else
                        <img src="{{ $safe($still) }}" alt="" loading="lazy">
                    @endif
                    @if ($video)<span class="pd-gallery-play" aria-hidden="true"></span>@endif
                </a>
            </li>
        @endforeach
    </ul>
    <x-pd.lightbox :id="$id" :label="$label" />
</div>
