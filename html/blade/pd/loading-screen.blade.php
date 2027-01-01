{{--
  A whole loading screen: app, bar, bolts, circle, count, fill, gauge, logo, loop, outline, steps or welcome, from
  resources/paradise/loading. Put it first in <body>, and when the page has drawn take it away:
  document.getElementById("pd-loading").dataset.done = "". label says what is being done, name stands where it names the app.
--}}
@props(['screen' => 'app', 'label' => null, 'name' => null])
@php
    $file = resource_path("paradise/loading/$screen.html");
    throw_unless(preg_match('/^[a-z]+$/D', $screen) && is_file($file), InvalidArgumentException::class, "There is no loading screen \"$screen\" in resources/paradise/loading.");
    $page = file_get_contents($file);
    if ($label !== null) {
        $page = preg_replace_callback('~(class="pd-says">)[^<]*~', fn ($m) => $m[1].e($label), $page);
    }
    if ($name !== null) {
        $page = str_replace('>Your app<', '>'.e($name).'<', $page);
    }
@endphp
{!! $page !!}
