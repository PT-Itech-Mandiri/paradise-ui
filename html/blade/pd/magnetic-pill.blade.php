{{-- A push-push pill. A checkbox, so a row of them is sent with a form and takes wire:model. --}}
@props(['name', 'label', 'value' => '1', 'tone' => 'navy', 'checked' => false, 'size' => 'md'])
<label class="pd-pill pd-paint pd-hand pd-finger" data-paint="{{ $tone }}" @if ($size !== 'md') data-size="{{ $size }}" @endif>
    <input {{ $attributes->merge(['type' => 'checkbox', 'name' => $name, 'value' => $value]) }} @checked($checked)>
    <span class="pd-pill-wall" aria-hidden="true"></span>
    <span class="pd-pill-cap">
        <span class="pd-pill-socket" aria-hidden="true"><span class="pd-ctl-tick" aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M4.5 12.8l4.9 4.9L19.8 6.6"></path></svg></span></span></span>
        <span>{{ $label }}</span>
    </span>
</label>
