{{-- Keys in one slot: radios, or with multiple checkboxes sent as name[]. --}}
@props(['name', 'label', 'options', 'value' => null, 'multiple' => false, 'tone' => 'red', 'disabled' => false])
@php
    $chosen = array_map('strval', (array) old($name, $value ?? ($multiple ? [] : [array_key_first($options)])));
@endphp
<div {{ $attributes->class('pd-key-bank pd-housing pd-slot')->merge(['role' => $multiple ? 'group' : 'radiogroup', 'aria-label' => $label]) }} @if ($disabled) data-disabled @endif>
    @foreach ($options as $v => $o)
        @php
            $o = is_array($o) ? $o : ['label' => $o];
            $only = $o['iconOnly'] ?? false;
        @endphp
        <label class="pd-key pd-paint pd-hand" data-tone="cream" @if ($only) title="{{ $o['label'] }}" @endif>
            <input type="{{ $multiple ? 'checkbox' : 'radio' }}" class="pd-sr-only" name="{{ $multiple ? $name.'[]' : $name }}" value="{{ $v }}" @checked(in_array((string) $v, $chosen, true)) @disabled($disabled || ($o['disabled'] ?? false)) @if ($only) aria-label="{{ $o['label'] }}" @endif>
            <span class="pd-key-top pd-cap">
                <span class="pd-key-lamp pd-paint" data-tone="{{ $tone }}" aria-hidden="true"><span></span><span></span></span>
                @isset($o['icon'])<x-pd.icon :name="$o['icon']" />@endisset
                @unless ($only)<span class="pd-key-word">{{ $o['label'] }}</span>@endunless
            </span>
        </label>
    @endforeach
</div>
