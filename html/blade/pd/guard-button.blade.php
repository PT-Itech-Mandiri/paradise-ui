{{-- A button under a hinged cover. It tells pd:confirm. type="submit" with a name sends the form. --}}
@props(['cover' => 'Lift to unlock', 'done' => 'Done', 'wait' => 5000, 'disabled' => false, 'type' => 'button', 'name' => null, 'value' => null, 'coverOpen' => 'The cover is open.'])
<div {{ $attributes->class('pd-guard pd-housing')->merge(['data-wait' => $wait, 'data-done' => $done, 'data-cover-open' => $coverOpen]) }} @if ($disabled) data-disabled @endif>
    <div class="pd-guard-plate pd-plate">
        <div class="pd-guard-well pd-slot">
            <x-pd.push-button :type="$type" :name="$name" :value="$value" :disabled="$disabled">{{ $slot }}</x-pd.push-button>
        </div>
        <span class="pd-guard-shadow" aria-hidden="true"></span>
        <button type="button" class="pd-guard-lid pd-paint pd-ring pd-hand" data-tone="ink" aria-expanded="false" @disabled($disabled)>
            <span class="pd-guard-face">
                <span class="pd-guard-hatch" aria-hidden="true"></span>
                <span class="pd-guard-title">{{ $slot }}</span>
                <span class="pd-guard-cover"><x-pd.icon name="chevron-up" />{{ $cover }}</span>
            </span>
            <span class="pd-guard-inside" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
        <span class="pd-guard-hinge" aria-hidden="true"><span></span><span></span></span>
    </div>
    <span class="pd-guard-said pd-sr-only" role="status"></span>
</div>
