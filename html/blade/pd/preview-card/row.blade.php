@props(['title', 'text' => null, 'icon' => null])
<span {{ $attributes->class('pd-preview-row') }}>
    @if ($icon)<x-pd.icon :name="$icon" />@endif
    <span><strong>{{ $title }}</strong> @if ($text)<small>{{ $text }}</small>@endif</span>
</span>
