{{-- News about the page itself. variant: info, success, warning, destructive. dismiss gives it a cross, banner runs from edge to edge. --}}
@props(['title', 'variant' => 'info', 'action' => null, 'dismiss' => false, 'banner' => false, 'dismissLabel' => 'Dismiss'])
<div {{ $attributes->class('pd-alert')->merge(['role' => $variant === 'destructive' ? 'alert' : 'status'] + ($variant === 'info' ? [] : ['data-variant' => $variant])) }} @if ($banner) data-banner @endif @if ($action && mb_strlen($title) > 28) data-long @endif>
    <div class="pd-alert-text">
        <p class="pd-alert-title">{{ $title }}</p>
        @if ($slot->hasActualContent())<div>{{ $slot }}</div>@endif
    </div>
    @if ($action)<div {{ $action->attributes->class('pd-actions') }}>{{ $action }}</div>@endif
    @if ($dismiss)<x-pd.button variant="ghost" size="icon-sm" icon="x" data-pd-dismiss aria-label="{{ $dismissLabel }}" />@endif
</div>
