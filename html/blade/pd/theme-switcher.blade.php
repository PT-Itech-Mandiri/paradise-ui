{{--
  Light, dark or as the computer has it: <x-pd.theme-switcher name="theme" paint />. With paint the page follows the choice and
  remembers it; without it the choice is only sent and told (pd:change).
--}}
@props(['name' => 'theme', 'value' => 'system', 'label' => 'Theme', 'labels' => [], 'iconOnly' => false, 'size' => 'default', 'paint' => false, 'disabled' => false])
<div {{ $attributes->class('pd-theme-switcher') }} role="radiogroup" aria-label="{{ $label }}" @if ($size !== 'default') data-size="{{ $size }}" @endif @if ($paint) data-paint @endif>
    @foreach (['light' => ['Light', 'sun'], 'dark' => ['Dark', 'moon'], 'system' => ['System', 'device-desktop']] as $theme => [$word, $icon])
        <label class="pd-theme">
            <input type="radio" name="{{ $name }}" value="{{ $theme }}" @if ($iconOnly) aria-label="{{ $labels[$theme] ?? $word }}" @endif @checked($value === $theme) @disabled($disabled)>
            <x-pd.icon :name="$icon" />
            @if ($iconOnly)<span class="pd-sr-only">{{ $labels[$theme] ?? $word }}</span>@else{{ $labels[$theme] ?? $word }}@endif
        </label>
    @endforeach
</div>
