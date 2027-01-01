{{--
  <x-pd.comment name="Ana Example" role="Sales" time="Monday, 15:02">
    I tell the customer.
    <x-slot:replies><x-pd.comment name="Tom Example" time="15:05">Thank you.</x-pd.comment></x-slot:replies>
  </x-pd.comment>
--}}
@props(['name', 'time', 'role' => null, 'actions' => null, 'replies' => null])
<article {{ $attributes->class('pd-comment')->merge(['aria-label' => "Comment by $name"]) }}>
    <x-pd.avatar :$name />
    <div class="pd-comment-body">
        <p class="pd-comment-head"><span class="pd-comment-name">{{ $name }}</span><span class="pd-comment-meta">{{ $role ? "$role · $time" : $time }}</span></p>
        <div class="pd-comment-text">{{ $slot }}</div>
        @if ($actions && $actions->isNotEmpty())<div class="pd-comment-actions">{{ $actions }}</div>@endif
        @if ($replies && $replies->isNotEmpty())<div class="pd-comment-replies">{{ $replies }}</div>@endif
    </div>
</article>
