{{-- A counter like the one on a water meter. A number field, so it is sent with a form and takes wire:model. --}}
@props(['name', 'label', 'value' => 1, 'min' => 0, 'max' => 999, 'tone' => 'navy', 'less' => 'Less', 'more' => 'More'])
<div class="pd-roll pd-housing">
    <button class="pd-roll-key pd-ctl-push pd-paint pd-hand pd-ring pd-finger" type="button" data-tone="{{ $tone }}" data-by="-1" tabindex="-1" aria-label="{{ $less }} {{ $label }}">
        <span class="pd-ctl-ground pd-ground" aria-hidden="true"></span>
        <span class="pd-ctl-wall" aria-hidden="true"></span>
        <span class="pd-ctl-cap">
            <span class="pd-ctl-rim" aria-hidden="true"></span>
            <span class="pd-ctl-shade" aria-hidden="true"></span>
            <x-pd.icon name="minus" />
        </span>
    </button>
    <span class="pd-roll-plate pd-plate">
        <input {{ $attributes->merge(['class' => 'pd-roll-input', 'type' => 'number', 'inputmode' => 'numeric', 'name' => $name, 'value' => old($name, $value), 'min' => $min, 'max' => $max, 'aria-label' => $label]) }}>
        <span class="pd-roll-window" aria-hidden="true"><span class="pd-roll-shade"></span></span>
    </span>
    <button class="pd-roll-key pd-ctl-push pd-paint pd-hand pd-ring pd-finger" type="button" data-tone="{{ $tone }}" data-by="1" tabindex="-1" aria-label="{{ $more }} {{ $label }}">
        <span class="pd-ctl-ground pd-ground" aria-hidden="true"></span>
        <span class="pd-ctl-wall" aria-hidden="true"></span>
        <span class="pd-ctl-cap">
            <span class="pd-ctl-rim" aria-hidden="true"></span>
            <span class="pd-ctl-shade" aria-hidden="true"></span>
            <x-pd.icon name="plus" />
        </span>
    </button>
</div>
