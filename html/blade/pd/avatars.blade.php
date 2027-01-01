{{-- Faces over each other, and how many more there are: <x-pd.avatars :names="$team" max="3" /> --}}
@props(['names', 'max' => 4, 'size' => 'md'])
@php $more = count($names) - $max; @endphp
<div {{ $attributes->class('pd-avatar-group') }}>
    @foreach (collect($names)->take((int) $max) as $name)<x-pd.avatar :$name :$size />@endforeach
    @if ($more > 0)<span class="pd-avatar pd-avatar-more" role="img" aria-label="and {{ $more }} more" @if ($size !== 'md') data-size="{{ $size }}" @endif>+{{ $more }}</span>@endif
</div>
