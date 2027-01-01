{{--
  <x-pd.carousel label="Hills" :slides="[['src' => '/a.jpg', 'alt' => 'green hills']]" loop :autoplay="5000" thumbnails />
  Without slides the body is used: a <div class="pd-carousel-slide"> for each. autoplay is milliseconds on each slide.
--}}
@props(['label', 'slides' => [], 'loop' => false, 'autoplay' => 0, 'index' => 0, 'thumbnails' => false])
@php
    // A picture may be written into its address; a page that runs may not.
    $safe = static fn (string $url) => preg_match('~^(javascript|vbscript):|^data:(?!image/|audio/|video/)~i', preg_replace('/[\x00-\x20\x7f]+/', '', $url)) ? '#' : $url;
    $slides = array_values($slides);
    $pictures = array_filter($slides, static fn ($s) => isset($s['src']));
@endphp
<section {{ $attributes->class('pd-carousel')->merge(['aria-label' => $label]) }} @if ($loop) data-loop @endif @if ($autoplay) data-autoplay="{{ $autoplay }}" @endif @if ($index) data-index="{{ $index }}" @endif>
    <div class="pd-carousel-viewport" tabindex="0">
        @forelse ($slides as $i => $slide)
            <div class="pd-carousel-slide" aria-label="{{ $i + 1 }} of {{ count($slides) }}"><img src="{{ $safe($slide['src']) }}" alt="{{ $slide['alt'] ?? '' }}"></div>
        @empty
            {{ $slot }}
        @endforelse
    </div>
    <div class="pd-carousel-controls">
        <x-pd.icon-button label="Previous slide" icon="chevron-left" variant="outline" class="pd-carousel-prev" />
        <nav class="pd-carousel-pages" aria-label="Slides"></nav>
        @if ($autoplay)
            <x-pd.icon-button label="Stop the slides" icon="player-pause" class="pd-carousel-play" />
        @endif
        <x-pd.icon-button label="Next slide" icon="chevron-right" variant="outline" class="pd-carousel-next" />
    </div>
    @if ($thumbnails && $pictures)
        <div class="pd-carousel-thumbnails">
            @foreach ($pictures as $i => $slide)
                <button type="button" aria-label="Show {{ $slide['alt'] ?? 'slide '.($i + 1) }}"><img src="{{ $safe($slide['thumb'] ?? $slide['src']) }}" alt="" draggable="false"></button>
            @endforeach
        </div>
    @endif
</section>
