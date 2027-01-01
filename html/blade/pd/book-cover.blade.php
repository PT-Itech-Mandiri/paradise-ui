{{-- What is stamped on a cover of <x-pd.flip-book>. The slot is a picture. back is the one at the end. --}}
@props(['title', 'note' => null, 'back' => false])
<div {{ $attributes->class('pd-book-cover') }} @if ($back) data-back @endif>
    <div class="pd-book-title">
        <div>{{ $slot }}</div>
        <div>
            <h3>{{ $title }}</h3>
            @if ($note !== null)<p>{{ $note }}</p>@endif
        </div>
    </div>
</div>
