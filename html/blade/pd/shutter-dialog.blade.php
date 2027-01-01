{{-- A dialog as a rolling door. Open it with commandfor="the id" command="show-modal". tone: navy, red, yellow or steel. --}}
@props(['id', 'title', 'text' => null, 'footer' => null, 'bay' => 'BAY 04', 'tone' => 'navy', 'closeLabel' => 'Close shutter', 'showClose' => true])
<dialog {{ $attributes->class('pd-shutter')->merge(['closedby' => 'any']) }} id="{{ $id }}" aria-labelledby="{{ $id }}-title" @if ($text !== null) aria-describedby="{{ $id }}-text" @endif data-hood="{{ $tone }}">
    <div class="pd-shutter-hood">
        <span><span class="pd-shutter-bolt" aria-hidden="true"></span><span class="pd-shutter-bay">{{ $bay }}</span></span>
        <span>
            <span class="pd-shutter-caution" aria-hidden="true"></span>
            @if ($showClose)<button type="button" class="pd-shutter-x" aria-label="{{ $closeLabel }}" commandfor="{{ $id }}" command="close"><x-pd.icon name="x" /></button>@endif
            <span class="pd-shutter-bolt" aria-hidden="true"></span>
        </span>
    </div>
    <div class="pd-shutter-clip">
        <div class="pd-shutter-roll">
            <div class="pd-shutter-door">
                <div class="pd-shutter-slats" aria-hidden="true"></div>
                <div class="pd-shutter-scroll">
                    <div class="pd-shutter-header">
                        <h2 id="{{ $id }}-title">{{ $title }}</h2>
                        @if ($text !== null)<p id="{{ $id }}-text">{{ $text }}</p>@endif
                    </div>
                    @if ($slot->isNotEmpty())<div class="pd-shutter-body">{{ $slot }}</div>@endif
                    @if ($footer !== null)<div class="pd-shutter-footer">{{ $footer }}</div>@endif
                </div>
            </div>
            <div class="pd-shutter-rail" aria-hidden="true"></div>
        </div>
    </div>
</dialog>
