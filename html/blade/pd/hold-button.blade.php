{{-- Held, it fills. It tells pd:confirm; with type="submit" it then sends its form. --}}
@props(['time' => 1100, 'tone' => 'red', 'size' => 'md', 'done' => 'Done', 'again' => 'Press again to confirm', 'hint' => 'Hold to confirm', 'id' => null])
@php $id ??= 'hold-'.(trim(preg_replace('/[^a-z0-9]+/i', '-', strip_tags($slot)), '-') ?: 'field'); @endphp
<button {{ $attributes->class('pd-push pd-hold pd-paint pd-ring pd-hand pd-finger')->merge(['type' => 'button', 'data-tone' => $tone, 'data-time' => $time, 'aria-describedby' => $id.'-hint']) }} @if ($size !== 'md') data-size="{{ $size }}" @endif>
    <span class="pd-push-ground pd-ground" aria-hidden="true"></span>
    <span class="pd-push-wall" aria-hidden="true"></span>
    <span class="pd-push-cap">
        <span class="pd-hold-under" aria-hidden="true"><span class="pd-hold-bar"></span></span>
        <span class="pd-push-face" aria-hidden="true"></span>
        <span class="pd-push-shade" aria-hidden="true"></span>
        <span class="pd-push-words pd-hold-words">
            <span class="pd-hold-label">{{ $slot }}</span>
            <span class="pd-hold-done" aria-hidden="true"><span class="pd-sw-tick" aria-hidden="true"><span></span></span>{{ $done }}</span>
            <span class="pd-hold-again" aria-hidden="true">{{ $again }}</span>
        </span>
    </span>
    <span class="pd-sr-only" id="{{ $id }}-hint">{{ $hint }}</span>
    <span class="pd-hold-said pd-sr-only" role="status"></span>
</button>
