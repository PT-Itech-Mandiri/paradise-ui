{{-- A slab on springs, for a whole card that is one button. Takes wire:click. --}}
@props(['tone' => 'navy', 'interactive' => true, 'disabled' => false])
<div {{ $attributes->class('pd-tactile pd-housing') }} @if ($interactive) role="button" @endif @if ($interactive && ! $disabled) tabindex="0" @endif @if ($disabled) aria-disabled="true" @endif>
    <span class="pd-tactile-ground pd-ground" aria-hidden="true"></span>
    <span class="pd-tactile-base" aria-hidden="true"></span>
    <div class="pd-tactile-face">
        <span class="pd-tactile-strip pd-paint" data-tone="{{ $tone }}" aria-hidden="true"></span>
        {{ $slot }}
    </div>
</div>
