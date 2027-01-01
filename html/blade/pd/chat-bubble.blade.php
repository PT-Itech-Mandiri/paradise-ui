{{--
  <x-pd.chat-bubble name="Ana Example" time="10:02">Where is the file?</x-pd.chat-bubble>
  mine puts it on the right. :first="false" for the next ones of the same person. state: sent, read.
--}}
@props(['name', 'time', 'mine' => false, 'first' => true, 'state' => null])
<div {{ $attributes->class('pd-chat-bubble') }} @if ($mine) data-mine @endif @if (! $first) data-follow @endif @if ($state) data-state="{{ $state }}" @endif>
    @if (! $mine)
        @if ($first)<x-pd.avatar :$name size="sm" />@else<span class="pd-chat-gap"></span>@endif
    @endif
    <div class="pd-chat-body">
        @if ($first && ! $mine)<p class="pd-chat-name">{{ $name }}</p>@endif
        <div class="pd-chat-text">{{ $slot }}</div>
        <p class="pd-chat-meta">{{ $time }}@if ($state)<x-pd.icon :name="$state === 'read' ? 'checks' : 'check'" /><span class="pd-sr-only">{{ $state }}</span>@endif</p>
    </div>
</div>
