{{-- One part that most people do not need: <x-pd.collapsible title="More about the weight">...</x-pd.collapsible> --}}
@props(['title', 'open' => false, 'indent' => false])
<details {{ $attributes->class('pd-collapsible') }} @if ($open) open @endif wire:ignore.self>
    <summary class="pd-collapsible-trigger">{{ $title }}</summary>
    <div class="pd-collapsible-content" @if ($indent) data-indent @endif>{{ $slot }}</div>
</details>
