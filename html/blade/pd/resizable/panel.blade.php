{{-- One panel. Without a size it takes an equal share of what is left. --}}
@props(['size' => null, 'min' => null, 'max' => null])
<div {{ $attributes->class('pd-resizable-panel')->style($size === null ? [] : ['--pd-size:'.(float) $size]) }} @if ($min !== null) data-min="{{ $min }}" @endif @if ($max !== null) data-max="{{ $max }}" @endif>{{ $slot }}</div>
