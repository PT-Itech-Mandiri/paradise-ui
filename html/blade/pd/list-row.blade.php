{{-- One line of a list, inside <x-pd.list>. With href it is a link, with button a button, and with a control slot (an input whose id is `for`) the whole row presses it. --}}
@props(['title', 'text' => null, 'icon' => null, 'leading' => null, 'trailing' => null, 'href' => null, 'button' => false, 'control' => null, 'for' => null, 'chevron' => null, 'disabled' => false])
@php
    $tag = $control !== null ? 'div' : ($href !== null ? 'a' : ($button ? 'button' : 'div'));
    $arrow = $control === null && ($chevron ?? ($href !== null || $button));
@endphp
<li>
    <{{ $tag }} {{ $attributes->class('pd-list-row') }}
        @if ($control !== null) data-control @endif
        @if ($tag === 'a') @if ($disabled) aria-disabled="true" @else href="{{ $href }}" @endif @endif
        @if ($tag === 'button') type="button" @disabled($disabled) @elseif ($disabled) data-disabled @endif
    >
        @if ($leading !== null || $icon !== null)
            <span class="pd-list-row-lead">@if ($leading !== null){{ $leading }}@else<x-pd.icon :name="$icon" />@endif</span>
        @endif
        <span class="pd-list-row-words">
            @if ($control !== null)<label for="{{ $for }}">{{ $title }}</label>@else<b>{{ $title }}</b>@endif
            @if ($text !== null)<small>{{ $text }}</small>@endif
        </span>
        @if ($trailing !== null)<span class="pd-list-row-trail">{{ $trailing }}</span>@endif
        {{ $control }}
        @if ($arrow)<x-pd.icon name="chevron-right" class="pd-list-row-chevron" />@endif
    </{{ $tag }}>
</li>
