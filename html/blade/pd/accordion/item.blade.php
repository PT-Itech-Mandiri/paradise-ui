@aware(['one' => null])
@props(['title', 'open' => false])
<details {{ $attributes->class('pd-accordion-item')->merge($one ? ['name' => $one] : []) }} @if ($open) open @endif wire:ignore.self>
    <summary class="pd-accordion-trigger">{{ $title }}</summary>
    <div class="pd-accordion-content">{{ $slot }}</div>
</details>
