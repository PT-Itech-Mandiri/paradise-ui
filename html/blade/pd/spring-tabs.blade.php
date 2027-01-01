{{-- Tabs in a tray with one painted cap. A tab with 'controls' shows and hides the element with that id. --}}
@props(['label', 'options', 'value' => null, 'tone' => 'navy'])
@php $value = (string) ($value ?? array_key_first($options)); @endphp
<div {{ $attributes->class('pd-spring-tabs pd-housing pd-tray pd-hand pd-paint')->merge(['data-tone' => $tone, 'role' => 'tablist', 'aria-label' => $label]) }}>
    @foreach ($options as $v => $o)
        @php
            $o = is_array($o) ? $o : ['label' => $o];
            $now = (string) $v === $value;
        @endphp
        <button class="pd-spring-tab pd-ring" type="button" role="tab" value="{{ $v }}" aria-selected="{{ $now ? 'true' : 'false' }}" tabindex="{{ $now ? 0 : -1 }}" @isset($o['controls']) aria-controls="{{ $o['controls'] }}" @endisset>
            @isset($o['icon'])<x-pd.icon :name="$o['icon']" />@endisset
            <span>{{ $o['label'] }}</span>
            @isset($o['badge'])<span class="pd-spring-badge">{{ $o['badge'] }}</span>@endisset
        </button>
    @endforeach
</div>
