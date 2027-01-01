{{-- A line drawing in the colours of the theme, from resources/paradise/drawings. --}}
@props(['name' => 'crate'])
@php
    $file = resource_path("paradise/drawings/$name.svg");
    throw_unless(preg_match('/^[a-z]+$/D', $name) && is_file($file), InvalidArgumentException::class, "There is no drawing \"$name\" in resources/paradise/drawings.");
@endphp
{!! trim(file_get_contents($file)) !!}
