{{--
  A cord to pull. It sends pd:pull; call detail.wait(promise) to keep the wheel turning. With type="submit" a pull sends the
  form, with the name and value you give it. aria-busy="true" on the button turns the wheel too. words: beside or under.
--}}
@props(['label', 'note' => null, 'tone' => 'red', 'words' => 'beside', 'disabled' => false, 'type' => 'button'])
<div class="pd-cord pd-housing" data-words="{{ $words }}">
    <span class="pd-cord-box">
        <span class="pd-cord-head pd-plate" aria-hidden="true">
            <svg viewBox="-20 -20 40 40">
                <circle class="pd-cord-dim" r="18" />
                <g class="pd-cord-wheel">
                    <circle r="15" fill="#5d626a" />
                    @foreach ([0, 120, 240] as $deg)
                        <circle class="pd-cord-hole" r="4.2" cx="{{ round(cos(deg2rad($deg)) * 8, 2) }}" cy="{{ round(sin(deg2rad($deg)) * 8, 2) }}" />
                    @endforeach
                </g>
                <circle class="pd-cord-dim" r="2.6" />
            </svg>
        </span>
        <button {{ $attributes->class('pd-cord-key pd-paint pd-hand')->merge(['type' => $type, 'data-tone' => $tone]) }} @disabled($disabled)>
            <span class="pd-cord-rope" aria-hidden="true">
                <span class="pd-cord-line"></span>
                <span class="pd-cord-bead"><span class="pd-ground"></span><span></span><span></span><span></span></span>
            </span>
            <span class="pd-sr-only">{{ $label }}</span>
        </button>
        <span class="pd-cord-ring" aria-hidden="true"></span>
    </span>
    <span class="pd-cord-words" aria-hidden="true"><b>{{ $label }}</b><small class="pd-cord-note">{{ $note ?? 'Pull and let go' }}</small></span>
    <span class="pd-sr-only" role="status"></span>
</div>
