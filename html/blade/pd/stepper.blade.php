{{-- Where someone is in a task with a fixed order. current counts from 0. back lets people go back to a done step. --}}
@props(['steps', 'current' => 0, 'back' => false, 'done' => 'done'])
<ol {{ $attributes->class('pd-stepper')->merge(['data-current' => $current]) }} @if ($back) data-back @endif>
    @foreach (array_values($steps) as $i => $s)
        @php
            $s = is_array($s) ? $s : ['label' => $s];
            $state = $i < $current ? 'done' : ($i === (int) $current ? 'now' : 'next');
            $face = $back && $state === 'done' ? 'button' : 'span';
        @endphp
        <li data-state="{{ $state }}" @if ($state === 'now') aria-current="step" @endif>
            <{{ $face }} class="pd-step-face" @if ($face === 'button') type="button" @endif>
                <span class="pd-step-mark"><b>{{ $i + 1 }}</b><x-pd.icon name="check" /></span>
                <span class="pd-step-words">
                    <b>{{ $s['label'] }}<span class="pd-sr-only pd-step-said" @if ($state !== 'done') hidden @endif> ({{ $done }})</span></b>
                    @isset($s['note'])<small>{{ $s['note'] }}</small>@endisset
                </span>
            </{{ $face }}>
            @unless ($loop->last)<span class="pd-step-line" aria-hidden="true"><span></span></span>@endunless
        </li>
    @endforeach
</ol>
