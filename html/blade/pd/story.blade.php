{{-- One page of <x-pd.story-player>. title is read aloud and written above it. --}}
@props(['title', 'seconds' => null])
<section {{ $attributes->class('pd-story') }} data-title="{{ $title }}" @if ($seconds !== null) data-seconds="{{ $seconds }}" @endif>{{ $slot }}</section>
