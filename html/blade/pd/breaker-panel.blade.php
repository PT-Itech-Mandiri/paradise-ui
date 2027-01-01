{{-- Settings that are on or off, as a panel of breakers. Each is sent as name[id], the main one as mainName. --}}
@props(['label', 'breakers', 'main' => null, 'mainLabel' => 'Everything', 'mainNote' => null, 'disabled' => false, 'name' => 'breakers', 'mainName' => 'main', 'stopped' => 'Stopped: %s'])
@php $id = trim(preg_replace('/[^a-z0-9]+/i', '-', $name), '-') ?: 'field'; @endphp
<div {{ $attributes->class('pd-breakers pd-housing pd-plate')->merge(['role' => 'group', 'aria-label' => $label, 'data-stopped' => $stopped]) }} @if ($disabled) data-disabled @endif>
    @if ($main !== null)
        <div class="pd-breaker-main">
            <span class="pd-breaker-switch pd-slot pd-hand">
                <input type="checkbox" role="switch" name="{{ $mainName }}" value="1" @checked($main) @disabled($disabled) aria-labelledby="{{ $id }}-main">
                <span class="pd-breaker-one" aria-hidden="true"></span>
                <span class="pd-breaker-zero" aria-hidden="true"></span>
                <span class="pd-breaker-lever pd-paint" data-tone="red" aria-hidden="true"><span></span><span></span></span>
            </span>
            <span class="pd-breaker-words">
                <b id="{{ $id }}-main">{{ $mainLabel }}</b>
                @if ($mainNote !== null)<small>{{ $mainNote }}</small>@endif
            </span>
        </div>
    @endif
    <ul>
        @foreach (array_values($breakers) as $i => $b)
            @php
                $tripped = ($b['tripped'] ?? null) ?: null;
                $note = $tripped === null ? ($b['note'] ?? '') : str_replace('%s', $tripped, $stopped);
            @endphp
            <li data-id="{{ $b['id'] }}" @isset($b['note']) data-note="{{ $b['note'] }}" @endisset @if ($tripped !== null) data-tripped="{{ $tripped }}" @endif>
                <span class="pd-breaker-switch pd-slot pd-hand">
                    <input type="checkbox" role="switch" name="{{ $name }}[{{ $b['id'] }}]" value="1" @checked(($b['on'] ?? false) && $tripped === null) @disabled($disabled || ($b['disabled'] ?? false)) aria-labelledby="{{ $id }}-{{ $i }}" @if ($note !== '') aria-describedby="{{ $id }}-{{ $i }}-note" @endif>
                    <span class="pd-breaker-one" aria-hidden="true"></span>
                    <span class="pd-breaker-zero" aria-hidden="true"></span>
                    <span class="pd-breaker-lever pd-paint" data-tone="{{ $tripped === null ? 'ink' : 'yellow' }}" aria-hidden="true"><span></span><span></span></span>
                </span>
                <span class="pd-breaker-words">
                    <b id="{{ $id }}-{{ $i }}">{{ $b['label'] }}</b>
                    <small id="{{ $id }}-{{ $i }}-note" @if ($note === '') hidden @endif>{{ $note }}</small>
                </span>
                <span class="pd-breaker-lamp" aria-hidden="true"></span>
            </li>
        @endforeach
    </ul>
</div>
