{{-- A face, or the first letters of a name in a colour that stays with that name. size: sm, lg, xl. status: online, away. --}}
@props(['name', 'src' => null, 'size' => 'md', 'status' => null])
@php
    preg_match_all('/(?<![^\s])[^\s\p{L}\p{N}]*([\p{L}\p{N}]\p{M}*)/u', $name, $letters);
    $tone = array_sum(array_map(mb_ord(...), mb_str_split($name))) % 4 + 1;
@endphp
<span {{ $attributes->class('pd-avatar') }} role="img" aria-label="{{ $status ? "$name, $status" : $name }}" data-tone="{{ $tone }}" @if ($size !== 'md') data-size="{{ $size }}" @endif @if ($status) data-status="{{ $status }}" @endif>
    @if ($src)<img src="{{ $src }}" alt="">@else<span class="pd-avatar-letters" aria-hidden="true">{{ mb_strtoupper(implode('', array_slice($letters[1], 0, 2))) ?: '?' }}</span>@endif
</span>
