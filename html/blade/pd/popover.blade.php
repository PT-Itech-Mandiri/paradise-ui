{{-- A button and a small box beside it: <x-pd.popover id="sch" label="What is SCH 40?" title="Schedule 40">...</x-pd.popover> --}}
@props(['id', 'label', 'title' => null, 'align' => 'center', 'side' => 'bottom', 'variant' => 'outline', 'size' => 'default', 'icon' => null])
<x-pd.button :$variant :$size :$icon popovertarget="{{ $id }}" aria-haspopup="dialog" aria-expanded="false" {{ $attributes }}>{{ $label }}</x-pd.button>
<div class="pd-popover" id="{{ $id }}" popover role="dialog" tabindex="-1" wire:ignore.self @if ($title) aria-labelledby="{{ $id }}-title" @endif @if ($align !== 'end') data-align="{{ $align }}" @endif @if ($side === 'top') data-side="top" @endif>
    @if ($title)<h3 class="pd-popover-title" id="{{ $id }}-title">{{ $title }}</h3>@endif
    <div class="pd-popover-text">{{ $slot }}</div>
</div>
