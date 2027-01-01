{{-- A slip with a stub to tear off. Attributes go to the stub, which is a button: type="submit" sends a form with it. --}}
@props(['action', 'hint' => 'Tear off to send', 'done' => 'Sent', 'resetAfter' => 0, 'torn' => false, 'disabled' => false])
<div class="pd-ticket" data-reset="{{ $resetAfter }}" @if ($torn) data-torn @endif>
    <div class="pd-ticket-slip">
        {{ $slot }}
        <span class="pd-ticket-done" aria-hidden="true"><span class="pd-icon" data-icon="check" aria-hidden="true"></span>{{ $done }}</span>
    </div>
    <div class="pd-ticket-foot">
        <button {{ $attributes->merge(['type' => 'button'])->class('pd-ticket-stub pd-ring pd-hand') }} @disabled($disabled)>
            <span class="pd-ticket-paper" aria-hidden="true"></span>
            <span class="pd-ticket-shade" aria-hidden="true"></span>
            <span class="pd-ticket-words"><b>{{ $action }}</b><small>{{ $hint }}</small></span>
            <span class="pd-ticket-arrow" aria-hidden="true"><span class="pd-icon" data-icon="arrow-down" aria-hidden="true"></span></span>
        </button>
    </div>
    <span role="status" class="pd-sr-only"></span>
</div>
