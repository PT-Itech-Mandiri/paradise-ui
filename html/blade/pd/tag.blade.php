{{--
  Something a person put there: <x-pd.tag remove text="Late" name="filters[]" />. remove adds the button that takes it away, and
  with a name it is sent with a form until it is taken away.
--}}
@props(['text', 'remove' => false, 'icon' => null, 'name' => null, 'value' => null, 'removeLabel' => null])
<span {{ $attributes->class('pd-tag') }}>
    @if ($icon)<x-pd.icon :name="$icon" />@endif
    <span>{{ $text }}</span>
    @if ($name)<input type="hidden" name="{{ $name }}" value="{{ $value ?? $text }}">@endif
    @if ($remove)<button type="button" class="pd-tag-remove" value="{{ $value ?? $text }}" aria-label="{{ $removeLabel ?? "Remove $text" }}"><x-pd.icon name="x" /></button>@endif
</span>
