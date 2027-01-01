{{-- With href it is a link, else listen for pd:select; detail.value is value. words are more words it is found by. --}}
@props(['icon' => null, 'keys' => null, 'words' => null])
@php
    $tag = $attributes->has('href') ? 'a' : 'button';
    $more = ['role' => 'option', 'tabindex' => '-1'] + ($tag === 'button' ? ['type' => 'button'] : []) + ($words === null ? [] : ['data-words' => $words]);
@endphp
<{{ $tag }} {{ $attributes->class('pd-command-item')->merge($more) }}>
    @if ($icon)<x-pd.icon :name="$icon" />@endif
    <span class="pd-command-text">{{ $slot }}</span>
    @if ($keys)<x-pd.kbd>{{ $keys }}</x-pd.kbd>@endif
</{{ $tag }}>
