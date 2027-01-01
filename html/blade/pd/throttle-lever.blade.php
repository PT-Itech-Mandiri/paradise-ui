{{-- A lever in a gate, over a group of radios: it takes wire:model. options is value => label, the lowest first. --}}
@props(['name', 'label', 'options', 'value' => null, 'tone' => 'red', 'disabled' => false, 'id' => null])
@php
    $id ??= trim(preg_replace('/[^\w-]+/', '-', $name), '-');
    $keys = array_map('strval', array_keys($options));
    $at = max(0, (int) array_search((string) old($name, $value), $keys, true));
    $last = count($keys) - 1;
@endphp
<fieldset class="pd-throttle pd-housing" id="{{ $id }}" role="radiogroup" aria-label="{{ $label }}" @disabled($disabled)>
    <span class="pd-throttle-name" aria-hidden="true">{{ $label }}</span>
    <div class="pd-throttle-plate pd-plate pd-hand" style="--pd-share: {{ round($last ? $at / $last : 0, 2) }}">
        <span class="pd-throttle-gate pd-slot" aria-hidden="true"></span>
        @foreach (array_values($options) as $i => $text)
            <label class="pd-throttle-step" style="--pd-y: {{ round($last ? (1 - $i / $last * 2) * 66 : 0, 2) }}px">
                <input {{ $attributes->merge(['type' => 'radio', 'name' => $name, 'value' => $keys[$i]]) }} @checked($i === $at)>
                <i aria-hidden="true"></i><span>{{ $text }}</span>
            </label>
        @endforeach
        <span class="pd-throttle-pivot" aria-hidden="true">
            <span class="pd-throttle-arm"></span>
            <span class="pd-throttle-shadow pd-ground"></span>
            <span class="pd-throttle-grip pd-paint" data-tone="{{ $tone }}"><span></span><span><i></i><i></i><i></i></span></span>
        </span>
    </div>
</fieldset>
