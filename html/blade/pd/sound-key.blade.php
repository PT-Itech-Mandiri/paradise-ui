{{-- One key turns the sounds of the controls on and off, three bars set how loud. The browser keeps the choice. --}}
@props(['label' => 'Click sounds', 'words' => true, 'on' => 'Sound on', 'off' => 'Turn sound on', 'howLoud' => 'How loud', 'steps' => ['Low', 'Normal', 'Loud']])
<div {{ $attributes->class('pd-sound-key pd-housing pd-plate')->merge(['role' => 'group', 'aria-label' => $label]) }}>
    <button class="pd-push pd-paint pd-ring pd-hand pd-finger" type="button" data-tone="cream" data-size="sm" aria-pressed="false">
        <span class="pd-push-ground pd-ground" aria-hidden="true"></span>
        <span class="pd-push-wall" aria-hidden="true"></span>
        <span class="pd-push-cap">
            <span class="pd-push-face" aria-hidden="true"></span>
            <span class="pd-push-shade" aria-hidden="true"></span>
            <span class="pd-push-words">
                <span class="pd-push-idle"><x-pd.icon name="volume-off" /><span class="pd-sound-words{{ $words ? '' : ' pd-sr-only' }}" data-on="{{ $on }}" data-off="{{ $off }}">{{ $off }}</span></span>
            </span>
        </span>
    </button>
    <span class="pd-sound-steps" role="radiogroup" aria-label="{{ $howLoud }}">
        @foreach (array_values($steps) as $i => $step)
            <button type="button" class="pd-ring pd-hand" role="radio" aria-checked="false" aria-label="{{ $step }}" title="{{ $step }}" tabindex="{{ $i === 1 ? '0' : '-1' }}"><span class="pd-slot"></span></button>
        @endforeach
    </span>
</div>
