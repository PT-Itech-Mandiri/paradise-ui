{{-- Two to five short choices, all in sight. Radios, so the choice is sent with a form and takes wire:model. --}}
@props(['name', 'label', 'options', 'value' => null, 'size' => 'default', 'disabled' => false])
<div {{ $attributes->whereDoesntStartWith('wire:model')->class('pd-segmented')->merge(['role' => 'radiogroup', 'aria-label' => $label]) }} @if ($size !== 'default') data-size="{{ $size }}" @endif>
    @foreach ($options as $v => $o)
        @php
            $o = is_array($o) ? $o : ['label' => $o];
            $only = isset($o['icon']) && ($o['iconOnly'] ?? false);
        @endphp
        <label class="pd-segment" @if ($only) data-icon-only @endif>
            <input {{ $attributes->whereStartsWith('wire:model') }} type="radio" name="{{ $name }}" value="{{ $v }}" @checked((string) $v === (string) old($name, $value)) @disabled($disabled || ($o['disabled'] ?? false)) @if ($only) aria-label="{{ $o['label'] }}" @endif>
            @isset($o['icon'])<x-pd.icon :name="$o['icon']" />@endisset
            @unless ($only)<span>{{ $o['label'] }}</span>@endunless
        </label>
    @endforeach
</div>
