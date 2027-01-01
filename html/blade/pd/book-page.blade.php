{{-- A page of <x-pd.flip-book>. plain leaves out the frame, for a picture that fills it. section begins a part of the book. --}}
@props(['title' => null, 'note' => null, 'level' => 3, 'plain' => false, 'section' => null, 'color' => null])
@php $level = max(2, min(6, (int) $level)); @endphp
<div {{ $attributes->class('pd-book-page') }} @if ($section !== null) data-section="{{ $section }}" @endif @if ($color !== null) data-color="{{ $color }}" @endif>
    @if ($plain)
        {{ $slot }}
    @else
        <div class="pd-book-sheet">
            @if ($title !== null)
                <div class="pd-book-heading">
                    <h{{ $level }}>{{ $title }}</h{{ $level }}>
                    @if ($note !== null)<span>{{ $note }}</span>@endif
                </div>
            @endif
            {{ $slot }}
        </div>
    @endif
</div>
