{{-- The lines for <head>. The files lie in public/paradise. `play` adds the showpieces and moving controls. --}}
@props(['path' => 'paradise', 'play' => false])
<link rel="stylesheet" href="{{ asset($path.'/paradise.css') }}">
<script src="{{ asset($path.'/paradise.js') }}"></script>
@if ($play)
<link rel="stylesheet" href="{{ asset($path.'/paradise-play.css') }}">
<script src="{{ asset($path.'/paradise-play.js') }}"></script>
@endif
