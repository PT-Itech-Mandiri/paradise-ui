{{-- Yes or no as it is done at a desk: radio buttons that are stamps. Each option: value, label, mark and tone. --}}
@props(['label', 'options', 'name' => null, 'value' => null, 'by' => null, 'on' => null, 'empty' => 'Not decided yet', 'disabled' => false, 'id' => null])
@php
    $id ??= trim(preg_replace('/[^a-z0-9]+/i', '-', $name ?? $label), '-') ?: 'field';
    $name ??= $id;
    $value = old($name, $value);
    $foot = implode(', ', array_filter([$by, $on]));
@endphp
<div {{ $attributes->class('pd-stamps pd-housing pd-plate') }}>
    <div class="pd-stamps-paper">
        <span class="pd-stamps-label" id="{{ $id }}-label">{{ $label }}</span>
        <div class="pd-stamps-field">
            <span class="pd-stamps-empty" aria-hidden="true" @if ($value !== null) data-marked @endif>{{ $empty }}</span>
            @foreach ($options as $option)
                <svg class="pd-stamps-mark" viewBox="0 0 190 74" aria-hidden="true" data-tone="{{ $option['tone'] ?? 'navy' }}" data-value="{{ $option['value'] }}" data-mark="{{ $option['mark'] }}" @if ($option['value'] !== $value) hidden @endif>
                    {{-- Ink is never even: a mask of noise takes some of it away. --}}
                    <defs>
                        <filter id="{{ $id }}-n{{ $loop->index }}" x="0" y="0" width="1" height="1">
                            <feTurbulence type="fractalNoise" baseFrequency="0.55 0.4" numOctaves="2" seed="{{ strlen($option['mark']) }}"></feTurbulence>
                            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 -7 0 0 4.6"></feColorMatrix>
                        </filter>
                        <mask id="{{ $id }}-m{{ $loop->index }}"><rect width="190" height="74" filter="url(#{{ $id }}-n{{ $loop->index }})"></rect></mask>
                    </defs>
                    <g mask="url(#{{ $id }}-m{{ $loop->index }})">
                        <rect x="3" y="3" width="184" height="68" rx="7" fill="none" stroke="currentColor" stroke-width="3.6"></rect>
                        <rect x="8.5" y="8.5" width="173" height="57" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.2"></rect>
                        <text x="95" y="{{ $foot === '' ? 46 : 40 }}" text-anchor="middle" style="font-size:{{ round(min(23, 190 / max(6, mb_strlen($option['mark']))), 2) }}px">{{ $option['mark'] }}</text>
                        @if ($foot !== '')<text x="95" y="56" text-anchor="middle">{{ $foot }}</text>@endif
                    </g>
                </svg>
            @endforeach
        </div>
    </div>
    <div class="pd-stamps-row" role="radiogroup" aria-labelledby="{{ $id }}-label">
        @foreach ($options as $option)
            <label class="pd-stamp pd-paint pd-hand" data-tone="{{ $option['tone'] ?? 'navy' }}">
                <input type="radio" name="{{ $name }}" value="{{ $option['value'] }}" @checked($option['value'] === $value) @disabled($disabled)>
                <span class="pd-stamp-dent pd-slot" aria-hidden="true"></span>
                <span class="pd-stamp-shadow pd-ground" aria-hidden="true"></span>
                <span class="pd-stamp-body" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
                <span class="pd-stamp-label">{{ $option['label'] }}</span>
            </label>
        @endforeach
    </div>
    <span role="status" class="pd-sr-only"></span>
</div>
