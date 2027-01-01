{{-- A download button that stays down while it works. Do the work on the event pd:download; with href it is a link. --}}
@props(['done' => 'Saved', 'tone' => 'navy', 'duration' => 1600, 'reset' => 1800, 'href' => null])
@php
    $tag = $href === null ? 'button' : 'a';
    $own = ['data-tone' => $tone, 'data-state' => 'idle', 'data-duration' => $duration, 'data-reset' => $reset] + ($href === null ? ['type' => 'button'] : ['href' => $href, 'download' => true]);
@endphp
<{{ $tag }} {{ $attributes->class('pd-download pd-ctl-push pd-paint pd-hand pd-ring pd-finger')->merge($own) }}>
    <span class="pd-ctl-ground pd-ground" aria-hidden="true"></span>
    <span class="pd-ctl-wall" aria-hidden="true"></span>
    <span class="pd-ctl-cap">
        <span class="pd-download-well pd-slot" aria-hidden="true"><span class="pd-download-bar"></span></span>
        <span class="pd-ctl-rim" aria-hidden="true"></span>
        <span class="pd-ctl-shade" aria-hidden="true"></span>
        <span class="pd-download-faces">
            <span class="pd-download-ask"><x-pd.icon name="download" /><span>{{ $slot->isEmpty() ? 'Download' : $slot }}</span></span>
            <span class="pd-download-running" aria-hidden="true"><span class="pd-download-number">0%</span></span>
            <span class="pd-download-done"><span class="pd-ctl-tick" aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M4.5 12.8l4.9 4.9L19.8 6.6"></path></svg></span></span><span>{{ $done }}</span></span>
        </span>
    </span>
    <span class="pd-sr-only" role="status"></span>
</{{ $tag }}>
