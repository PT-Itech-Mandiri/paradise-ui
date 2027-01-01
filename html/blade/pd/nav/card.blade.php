@props(['title', 'icon' => null])
<li>
    <a {{ $attributes->class('pd-nav-card') }}>
        @if ($icon)<x-pd.icon :name="$icon" />@endif
        <span>
            <span class="pd-nav-title">{{ $title }}</span>
            @if ($slot->hasActualContent())<span class="pd-nav-text">{{ $slot }}</span>@endif
        </span>
    </a>
</li>
