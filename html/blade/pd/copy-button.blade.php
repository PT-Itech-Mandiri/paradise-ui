{{--
  Copies a text: <x-pd.copy-button text="ORDER-1042" label="Copy the order number" />. With words inside it is a button with words.
  from="#id" copies what stands there instead.
--}}
@props(['text' => null, 'from' => null, 'label' => 'Copy', 'variant' => null, 'size' => null, 'copiedLabel' => null, 'failedLabel' => null, 'rest' => null])
@php
    $words = $slot->isNotEmpty();
    $more = array_filter([
        'aria-label' => $words ? null : $label,
        'data-copy' => $text,
        'data-copy-from' => $from,
        'data-copied' => $copiedLabel,
        'data-failed' => $failedLabel,
        'data-rest' => $rest,
    ], fn ($v) => $v !== null);
@endphp
<x-pd.button :variant="$variant ?? ($words ? 'outline' : 'ghost')" :size="$size ?? ($words ? 'default' : 'icon')" icon="copy" {{ $attributes->class('pd-copy')->merge($more) }}>{{ $slot }}</x-pd.button>
<span class="pd-sr-only" role="status"></span>
