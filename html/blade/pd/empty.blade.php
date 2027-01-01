{{-- Nothing here yet: why, and the one thing to do about it. picture: crate, rack, joint, packed, wheel, line, or none. --}}
@props(['title', 'action' => null, 'picture' => 'crate'])
<div {{ $attributes->class('pd-empty') }}>
    @if ($picture)<x-pd.drawing :name="$picture" />@endif
    <p class="pd-empty-title">{{ $title }}</p>
    @if ($slot->hasActualContent())<p class="pd-empty-text">{{ $slot }}</p>@endif
    @if ($action)<div {{ $action->attributes->class('pd-empty-action') }}>{{ $action }}</div>@endif
</div>
