{{-- Inbox: the conversations beside the one that is open; on a phone the list comes first. --}}
@php
    // Invented conversations with invented companies. Hand the view your own in $talks and $said.
    $talks ??= [
        ['id' => 'acme', 'name' => 'Acme Refinery', 'about' => 'SO-1042, seamless pipe', 'last' => 'Can it be here before noon?', 'time' => '10:24', 'unread' => 2, 'here' => true],
        ['id' => 'rudi', 'name' => 'Rudi Elbow', 'about' => 'Warehouse', 'last' => 'Rack B is counted', 'time' => '09:51', 'unread' => 1, 'here' => true],
        ['id' => 'contoso', 'name' => 'Contoso Water', 'about' => 'QT-331, butterfly valves', 'last' => 'You: The offer is on its way', 'time' => 'Mon', 'unread' => 0, 'here' => false],
        ['id' => 'ada', 'name' => 'Ada Flange', 'about' => 'Purchasing', 'last' => 'The 10 inch lands on 11 January', 'time' => 'Mon', 'unread' => 0, 'here' => true],
        ['id' => 'north', 'name' => 'Northwind Shipyard', 'about' => 'SO-1047, flanges', 'last' => 'Thank you', 'time' => '22 Dec', 'unread' => 0, 'here' => false],
        ['id' => 'tail', 'name' => 'Tailspin Foods', 'about' => 'New customer', 'last' => '', 'time' => '21 Dec', 'unread' => 0, 'here' => false],
    ];
    // [mine, time, text, state, file]
    $said ??= [
        'acme' => [
            [false, '10:02', 'Good morning. Where is our pipe for the yearly stop?'],
            [true, '10:05', 'Good morning! It is on truck 7 now. I send you the packing list.', 'read'],
            [true, '10:06', '36 pipes, 12.4 tons.', 'read', 'SO-1042-packing-list.pdf'],
            [false, '10:21', 'Thanks, that is what we need. The crane is free until 13:00.'],
            [false, '10:24', 'Can it be here before noon?'],
        ],
        'rudi' => [[false, '09:51', 'Rack B is counted. 4 pipes more than the list says.']],
        'contoso' => [[true, 'Mon', 'The offer is on its way', 'read']],
        'ada' => [[false, 'Mon', 'The 10 inch lands on 11 January']],
        'north' => [[false, '22 Dec', 'Thank you']],
    ];
    $faces = ['👍', '🙏', '✅', '🚚', '📦', '🎉', '👀', '🔧'];
    $now = $talks[0];
@endphp
<x-screen.frame play page="inbox" title="Inbox" :crumbs="['Home' => url('screens/dashboard'), 'Inbox' => null]" fill>
    <div class="ib" id="inbox">
        <section class="ib-list" aria-label="Conversations">
            <div class="ib-head">
                <h1 class="ib-title">Inbox</h1>
                <x-pd.input-group type="search" id="ib-find" placeholder="Search people" aria-label="Search people">
                    <x-slot:before><x-pd.icon name="search" /></x-slot:before>
                </x-pd.input-group>
                <x-pd.segmented-control name="which" label="Which conversations" size="sm" value="all" class="ib-which" :options="['all' => 'All', 'unread' => 'Unread']" />
            </div>
            <div class="ib-people" role="region" aria-label="People">
                <div class="ib-ghosts" aria-hidden="true">
                    @for ($i = 0; $i < 4; $i++)
                        <div class="ib-ghost">
                            <x-pd.skeleton width="2.25rem" height="2.25rem" round />
                            <div><x-pd.skeleton width="66%" height="0.875rem" /><x-pd.skeleton height="0.75rem" /></div>
                        </div>
                    @endfor
                </div>
                <div class="ib-rows">
                    @foreach ($talks as $t)
                        <button type="button" class="ib-talk" data-id="{{ $t['id'] }}" data-name="{{ $t['name'] }}" data-about="{{ $t['about'] }}" @if ($t['unread']) data-unread @endif @if ($loop->first) aria-current="true" @endif>
                            <x-pd.avatar :name="$t['name']" :status="$t['here'] ? 'online' : null" />
                            <span class="ib-words">
                                <span class="ib-line ib-top"><span class="ib-name">{{ $t['name'] }}</span><span class="ib-time">{{ $t['time'] }}</span></span>
                                <span class="ib-line">
                                    <span class="ib-last">{{ $t['last'] }}</span>
                                    @if ($t['unread'])<span class="pd-badge ib-count">{{ $t['unread'] }}<span class="pd-sr-only"> unread</span></span>@endif
                                </span>
                            </span>
                        </button>
                    @endforeach
                </div>
                <div id="ib-nobody" hidden><x-pd.empty title="Nobody here" picture="joint" class="ib-empty" /></div>
            </div>
        </section>
        <section class="ib-talking" aria-label="Conversation with {{ $now['name'] }}">
            <div class="ib-bar">
                <x-pd.icon-button label="Back to the list" icon="arrow-left" class="ib-back" id="ib-back" :tip="false" />
                <span id="ib-face"><x-pd.avatar :name="$now['name']" :status="$now['here'] ? 'online' : null" /></span>
                <div class="ib-who">
                    <h2 id="ib-name">{{ $now['name'] }}</h2>
                    <p id="ib-about">{{ $now['about'] }}</p>
                </div>
                <x-pd.icon-button label="Call" icon="phone" />
                <x-pd.icon-button label="Add someone" icon="user-plus" />
            </div>
            <div class="ib-messages" role="region" aria-label="Messages" tabindex="0">
                <div class="ib-wait"><x-pd.spinner /></div>
                <div class="ib-column">
                    @foreach ($talks as $t)
                        <div class="ib-thread" data-of="{{ $t['id'] }}" @if (! $loop->first) hidden @endif>
                            @if ($said[$t['id']] ?? [])
                                <x-pd.separator label="Today" class="ib-day" />
                                @foreach ($said[$t['id']] as $i => $m)
                                    <x-pd.chat-bubble :name="$m[0] ? 'You' : $t['name']" :time="$m[1]" :mine="$m[0]" :first="($said[$t['id']][$i - 1][0] ?? null) !== $m[0]" :state="$m[3] ?? null">{{ $m[2] }}@isset($m[4])<x-pd.file-item :name="$m[4]" :size="318000" :href="url('screens/inbox')" class="ib-file" />@endisset</x-pd.chat-bubble>
                                @endforeach
                                @if ($t['id'] === 'acme')<x-pd.chat-typing name="Acme Refinery" class="ib-typing" />@endif
                            @else
                                <x-pd.empty title="Say hello" picture="joint" class="ib-empty">You have not written to {{ $t['name'] }} yet.</x-pd.empty>
                            @endif
                        </div>
                    @endforeach
                </div>
            </div>
            <form class="ib-write" id="ib-write" method="post">
                @csrf
                <x-pd.icon-button label="Add a file" icon="paperclip" :tip="false" />
                <x-pd.popover id="faces" side="top" variant="ghost" size="icon" class="ib-smile" aria-label="Faces">
                    <x-slot:label><x-pd.icon name="mood-smile" /></x-slot:label>
                    <div class="ib-faces">
                        @foreach ($faces as $f)
                            <x-pd.button variant="ghost" size="icon" class="ib-face" aria-label="Add {{ $f }}" popovertarget="faces" popovertargetaction="hide">{{ $f }}</x-pd.button>
                        @endforeach
                    </div>
                </x-pd.popover>
                <x-pd.textarea name="message" :rows="1" id="ib-text" class="ib-text" placeholder="Write a message" aria-label="Your message" />
                <x-pd.icon-button label="Send" icon="send" variant="default" type="submit" id="ib-send" disabled :tip="false" />
            </form>
        </section>
        <template id="ib-mine"><x-pd.chat-bubble name="You" time="Now" mine state="sent" class="ib-new"></x-pd.chat-bubble></template>
    </div>
</x-screen.frame>
