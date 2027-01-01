{{-- One number that matters. change is in percent, and :good="false" says it is not a good one. The slot stands under it. --}}
@props(['label', 'value', 'unit' => null, 'change' => null, 'good' => true, 'note' => null, 'icon' => null])
@php
    // A long figure gets smaller, never broken in the middle.
    $long = $value instanceof Illuminate\Contracts\Support\Htmlable ? 0 : mb_strlen((string) $value);
@endphp
<section {{ $attributes->class('pd-card pd-stat') }}>
    <div class="pd-stat-head">
        <h3>{{ $label }}</h3>
        @if ($icon)<x-pd.icon :name="$icon" />@endif
    </div>
    <div class="pd-stat-figure" @if ($long > 7) data-long style="--long:{{ $long }}" @endif>
        <p class="pd-stat-value"><span class="pd-stat-number">{{ $value }}</span>@if ($unit) <span class="pd-stat-unit">{{ $unit }}</span>@endif</p>
    </div>
    @if ($change !== null || $note)
        <p class="pd-stat-note">
            @if ($change !== null)
                <span class="pd-stat-change" @if (! $good) data-bad @endif><x-pd.icon :name="$change < 0 ? 'arrow-down-right' : 'arrow-up-right'" /><span class="pd-sr-only">{{ $change < 0 ? 'down' : 'up' }}</span> {{ abs($change) }}%</span>
            @endif
            @if ($note)<span>{{ $note }}</span>@endif
        </p>
    @endif
    {{ $slot }}
</section>
