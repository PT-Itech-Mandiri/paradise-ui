{{-- Someone is writing: <x-pd.chat-typing name="Ana Example" /> --}}
@props(['name'])
<div {{ $attributes->class('pd-chat-typing') }} role="status">
    <x-pd.avatar :$name size="sm" />
    <span class="pd-chat-dots"><span class="pd-sr-only">{{ $name }} is writing</span><span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span></span>
</div>
