{{--
  <x-pd.diff-view label="total.js" :before="$old" :after="$new" />
  view="split" puts them side by side, context is how many lines round a change stay in sight. The script compares them.
--}}
@props(['label', 'before', 'after', 'view' => 'unified', 'context' => 3])
<div {{ $attributes->class('pd-diff-view')->merge(['data-view' => $view]) }} @if ($context != 3) data-context="{{ $context }}" @endif>
    <div class="pd-diff-head"><span class="pd-diff-name">{{ $label }}</span></div>
<pre class="pd-diff-before" aria-label="Before">
{{ $before }}</pre>
<pre class="pd-diff-after" aria-label="After">
{{ $after }}</pre>
</div>
