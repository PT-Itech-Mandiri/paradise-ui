{{-- One moment. tone: primary, success, warning or destructive. The slot says more. --}}
@props(['title', 'time' => null, 'icon' => null, 'tone' => 'default'])
<li {{ $attributes->class('pd-timeline-item')->merge($tone === 'default' ? [] : ['data-tone' => $tone]) }}>
    <span class="pd-timeline-mark">@if ($icon)<x-pd.icon :name="$icon" />@endif</span>
    <div class="pd-timeline-content">
        <p class="pd-timeline-title">{{ $title }}</p>
        @if ($time)<p class="pd-timeline-time">{{ $time }}</p>@endif
        @if ($slot->hasActualContent())<div class="pd-timeline-body">{{ $slot }}</div>@endif
    </div>
</li>
