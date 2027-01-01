{{-- A bolt on a rail. It is a range, so with a name it is sent with a form: 100 when open. reset="0" stays open. --}}
@props(['name' => null, 'label' => 'Slide to dispatch', 'done' => 'Dispatched', 'tone' => 'red', 'reset' => 2200, 'disabled' => false, 'notYet' => 'Not yet'])
<div {{ $attributes->class('pd-slide pd-housing pd-slot pd-hand')->merge(['data-state' => 'locked', 'data-reset' => $reset]) }}>
    <input type="range" @if ($name) name="{{ $name }}" @endif min="0" max="100" step="25" value="0" aria-label="{{ $label }}" aria-valuetext="{{ $notYet }}" @disabled($disabled)>
    <span class="pd-slide-floor" data-tone="{{ $tone }}" aria-hidden="true"><span class="pd-slide-fill"></span></span>
    <span class="pd-slide-teeth" aria-hidden="true">@for ($i = 0; $i < 10; $i++)<span></span>@endfor</span>
    <span class="pd-slide-words" aria-hidden="true">{{ $label }}<x-pd.icon name="chevrons-right" /></span>
    <span class="pd-slide-done" aria-hidden="true"><span class="pd-sw-tick"><span></span></span>{{ $done }}</span>
    <span class="pd-slide-handle pd-paint pd-cap" data-tone="{{ $tone }}" aria-hidden="true"><x-pd.icon name="lock" /></span>
    <span class="pd-slide-said pd-sr-only" role="status"></span>
</div>
