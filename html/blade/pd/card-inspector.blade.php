{{-- A card one can pick up and turn round. $front and $back are your own HTML; the slot "actions" takes more buttons. --}}
@props(['name', 'front', 'back', 'note' => null, 'actions' => null, 'ratio' => 5 / 7, 'size' => 400, 'edge' => '#efe6d2', 'turnLabel' => 'Turn it over', 'putLabel' => 'Put it back', 'id' => null])
@php
    $id ??= trim(preg_replace('/[^a-z0-9]+/i', '-', "look-$name"), '-');
    $under = $note === null && $actions === null ? 190 : 250;
@endphp
<div {{ $attributes->class('pd-inspector')->merge(['data-size' => $size, 'style' => "--ratio:$ratio"]) }}>
    <span class="pd-inspector-hole" aria-hidden="true"></span>
    <span class="pd-inspector-lying" aria-hidden="true" inert><span class="pd-card-face">{{ $front }}</span></span>
    <button type="button" class="pd-inspector-pick pd-ring" aria-label="Look at {{ $name }}" commandfor="{{ $id }}" command="show-modal"></button>
    <dialog class="pd-inspector-stage" id="{{ $id }}" aria-labelledby="{{ $id }}-name" aria-describedby="{{ $id }}-how">
        <h2 class="pd-sr-only" id="{{ $id }}-name">{{ $name }}</h2>
        <p class="pd-sr-only" id="{{ $id }}-how">Turn the card with the arrow keys. Escape puts it back.</p>
        <p class="pd-sr-only pd-inspector-side" aria-live="polite"></p>
        <div class="pd-inspector-body" style="--size:{{ $size }}px;--ratio:{{ $ratio }};--under:{{ $under }}px">
            <span class="pd-inspector-shadow" aria-hidden="true"></span>
            <div class="pd-inspector-card" style="--edge-colour:{{ $edge }}">
                @foreach ([-1, 0, 1] as $z)
                    <span class="pd-inspector-sheet" aria-hidden="true" style="transform:translateZ({{ $z }}px)"></span>
                @endforeach
                @foreach ([0, 100] as $x)
                    <span class="pd-inspector-wall" aria-hidden="true" style="left:{{ $x }}%"></span>
                @endforeach
                @foreach (['front' => $front, 'back' => $back] as $side => $what)
                    <div class="pd-inspector-face" data-side="{{ $side }}" aria-hidden="{{ $side === 'back' ? 'true' : 'false' }}">
                        <span class="pd-card-face">{{ $what }}</span>
                        <span class="pd-inspector-dark" aria-hidden="true"></span>
                    </div>
                @endforeach
            </div>
        </div>
        <div class="pd-inspector-bar">
            @if ($note !== null)<div class="pd-inspector-note">{{ $note }}</div>@endif
            <div class="pd-inspector-actions">
                <button type="button" class="pd-button pd-inspector-turn">{{ $turnLabel }}</button>
                {{ $actions }}
                <button type="button" class="pd-button pd-inspector-put" data-variant="outline" commandfor="{{ $id }}" command="close">{{ $putLabel }}</button>
            </div>
        </div>
    </dialog>
</div>
