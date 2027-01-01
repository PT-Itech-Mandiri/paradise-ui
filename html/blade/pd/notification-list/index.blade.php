{{--
  <x-pd.notification-list :items="$notices" />
  Each item: id, title, at (a date or a text such as 2026-11-18T16:00:00), and if you like text, read, icon and href.
  A press on a line sends pd:select, a change of read pd:read. The slot "empty" stands when there is nothing.
--}}
@props(['items' => [], 'size' => 10, 'label' => 'Notifications', 'now' => null, 'noun' => 'notifications', 'empty' => null])
@php
    $date = fn ($at) => $at === null || $at === '' ? null : ($at instanceof \DateTimeInterface ? \Carbon\CarbonImmutable::instance($at) : \Carbon\CarbonImmutable::parse($at));
    // A time written without its zone stays so: the browser reads it as its own.
    $stamp = fn ($given, $at) => is_string($given) ? $given : $at->format('c');
    $today = $date($now) ?? \Carbon\CarbonImmutable::now();
    $rows = collect($items)->map(fn ($i) => [...$i, 'day' => $date($i['at'] ?? null)])->sortByDesc(fn ($i) => $i['day']?->getTimestamp() ?? 0)->values();
    $unread = $rows->reject(fn ($i) => $i['read'] ?? false)->count();
@endphp
<section {{ $attributes->class('pd-notification-list')->merge(['aria-label' => $label, 'data-size' => $size]) }} @if ($now !== null) data-now="{{ $stamp($now, $today) }}" @endif @if ($noun !== 'notifications') data-noun="{{ $noun }}" @endif>
    <div class="pd-notification-head">
        <p class="pd-notification-count" role="status">{{ $unread ? "$unread unread" : 'All read' }}</p>
        <x-pd.button variant="ghost" size="sm" icon="checks" class="pd-notification-all" :attributes="new \Illuminate\View\ComponentAttributeBag($unread ? [] : ['aria-disabled' => 'true'])">Mark all as read</x-pd.button>
    </div>
    <div class="pd-notification-empty" @if ($rows->isNotEmpty()) hidden @endif>
        @if ($empty){{ $empty }}@else<x-pd.empty title="Nothing new" picture="">New notices show up here.</x-pd.empty>@endif
    </div>
    @foreach ($rows->groupBy(fn ($i) => $i['day']?->format('Y-m-d') ?? '') as $day => $group)
        @php
            $at = $day === '' ? null : \Carbon\CarbonImmutable::parse($day);
            $ago = $at === null ? null : intdiv(strtotime($today->format('Y-m-d').' UTC') - strtotime($day.' UTC'), 86400);
        @endphp
        <div class="pd-notification-day">
            <h3 class="pd-notification-date">{{ match (true) { $at === null => 'No date', $ago === 0 => 'Today', $ago === 1 => 'Yesterday', default => $at->format($at->year === $today->year ? 'l j F' : 'j F Y') } }}</h3>
            <ul class="pd-notification-items">
                @foreach ($group as $i)
                    @php
                        $read = $i['read'] ?? false;
                        $href = $i['href'] ?? null;
                        $tag = $href === null ? 'button' : 'a';
                    @endphp
                    <li class="pd-notification" data-id="{{ $i['id'] }}" wire:key="notice-{{ $i['id'] }}" @if (! $read) data-unread @endif>
                        <{{ $tag }} class="pd-notification-open" @if ($href === null) type="button" @else href="{{ $href }}" @endif>
                            @if ($i['icon'] ?? null)<span class="pd-notification-icon"><x-pd.icon :name="$i['icon']" /></span>@endif
                            <span class="pd-notification-words"><span class="pd-notification-title">{{ $i['title'] }}</span>@if (($i['text'] ?? null) !== null)<span class="pd-notification-text">{{ $i['text'] }}</span>@endif</span>
                            <span class="pd-notification-time">@if (! $read)<span class="pd-sr-only">Unread </span>@endif @if ($i['day'])<time datetime="{{ $stamp($i['at'], $i['day']) }}">{{ $i['day']->format('H:i') }}</time>@endif</span>
                        </{{ $tag }}>
                        <x-pd.button variant="ghost" size="icon-sm" class="pd-notification-mark" aria-label="Mark {{ $i['title'] }} as {{ $read ? 'unread' : 'read' }}"><span class="pd-notification-dot" aria-hidden="true"></span></x-pd.button>
                    </li>
                @endforeach
            </ul>
        </div>
    @endforeach
</section>
