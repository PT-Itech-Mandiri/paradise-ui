{{--
  <x-pd.code-block label="worker.log" :code="$log" :tones="[3 => 'warning', 4 => 'error']" />
  tones marks lines by their number, or is a function of the line and its number. The slot "actions" holds more buttons.
--}}
@props(['label', 'code', 'numbers' => true, 'start' => 1, 'tones' => null, 'wrap' => false, 'actions' => null])
@php
    $lines = preg_split('/\r?\n/', preg_replace('/\r?\n$/D', '', $code));
    $digits = strlen((string) ($start + count($lines) - 1));
@endphp
<figure {{ $attributes->class('pd-code-block')->merge(['style' => "--pd-digits: $digits;"]) }} @if ($wrap) data-wrap @endif>
    <figcaption>
        <span class="pd-code-name">{{ $label }}</span>
        {{ $actions }}
        <x-pd.icon-button label="Wrap long lines" icon="text-wrap" size="icon-sm" class="pd-code-block-wrap" aria-pressed="{{ $wrap ? 'true' : 'false' }}" />
        <x-pd.icon-button label="Copy" icon="copy" size="icon-sm" class="pd-code-block-copy" />
    </figcaption>
    <div class="pd-code-box" role="region" aria-label="{{ $label }}" tabindex="0">
        <pre><code>
            @foreach ($lines as $i => $line)
                @php
                    $tone = $tones instanceof Closure ? $tones($line, $start + $i) : $tones[$start + $i] ?? null;
                @endphp
                <span class="pd-code-line" @if ($tone) data-tone="{{ $tone }}" @endif>@if ($numbers)<span class="pd-code-number" aria-hidden="true">{{ $start + $i }}</span>@endif<span class="pd-code-text">{{ $line }}</span></span>
            @endforeach
        </code></pre>
    </div>
</figure>
