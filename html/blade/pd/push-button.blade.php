{{-- A button with a depth. Listen for pd:press to keep it down while work runs. --}}
@props(['tone' => 'red', 'size' => 'md', 'icon' => null, 'square' => false])
<button {{ $attributes->class('pd-push pd-paint pd-ring pd-hand pd-finger')->merge(['type' => 'button', 'data-tone' => $tone]) }} @if ($size !== 'md') data-size="{{ $size }}" @endif @if ($square) data-square @endif>
    <span class="pd-push-ground pd-ground" aria-hidden="true"></span>
    <span class="pd-push-wall" aria-hidden="true"></span>
    <span class="pd-push-cap">
        <span class="pd-push-face" aria-hidden="true"></span>
        <span class="pd-push-shade" aria-hidden="true"></span>
        <span class="pd-push-words">
            <span class="pd-push-idle">@if ($icon)<x-pd.icon :name="$icon" />@endif{{ $slot }}</span>
        </span>
    </span>
</button>
