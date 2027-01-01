{{--
  For a place that waits: ring, flange, dots, bar, loop, nut, wheel, gauge, fitting or kawung, from resources/paradise/loaders.
  value, from 0 to 100, shows how far it is. theme takes the colours of the theme, without it a loader has that of the text.
--}}
@props(['name' => 'ring', 'label' => 'Loading', 'value' => null, 'size' => 'default', 'theme' => false])
@php
    $file = resource_path("paradise/loaders/$name.html");
    throw_unless(preg_match('/^[a-z]+$/D', $name) && is_file($file), InvalidArgumentException::class, "There is no loader \"$name\" in resources/paradise/loaders.");
    $text = file_get_contents($file);
    $colours = $theme ? Str::match('/In colours: style="([^"]+)"/', $text) : '';
    preg_match('/viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/', $text, $box);
    $part = $value === null ? null : max(0, min(100, $value));
    $svg = preg_replace('/ (width|height|role|aria-label)="[^"]*"/', '', strstr($text, '<svg'), 4);
    $css = '<style>'.Str::between($text, '<style>', '</style>').'</style>';
@endphp
<span
    {{ $attributes->class('pd-loader')->style(array_filter([$colours, $part === null ? null : '--l-value:'.$part / 100])) }}
    role="{{ $part === null ? 'status' : 'progressbar' }}" aria-label="{{ $label }}"
    @if ($part !== null) aria-valuenow="{{ round($part) }}" aria-valuemin="0" aria-valuemax="100" @endif
    @if ($size !== 'default') data-size="{{ $size }}" @endif @if ($box[1] > $box[2] * 1.3) data-wide @endif
>{!! $css !!}{!! preg_replace('/^<svg/', '<svg aria-hidden="true"'.($part === null ? '' : ' data-value'), $svg) !!}</span>
