{{-- Workspace: a plan with a Gantt and a calendar, notices, a chat and a review, on tabs that become a bottom bar on a phone. --}}
@php
    // Invented work of a workshop team: roles, not people. Hand the view your own.
    $today = '2027-01-12';
    $views = ['plan' => ['Plan', 'calendar'], 'news' => ['Notices', 'bell'], 'talk' => ['Chat', 'message-2'], 'review' => ['Review', 'git-compare']];
    $events ??= [
        ['id' => 'e1', 'title' => 'Toolbox talk', 'date' => '2027-01-04', 'tone' => 'info'],
        ['id' => 'e2', 'title' => 'Crane check', 'date' => '2027-01-08', 'tone' => 'warning'],
        ['id' => 'e3', 'title' => 'Pressure test, line 12', 'date' => '2027-01-12', 'tone' => 'primary'],
        ['id' => 'e4', 'title' => 'Welder ticket renewal', 'date' => '2027-01-12', 'tone' => 'destructive'],
        ['id' => 'e5', 'title' => 'Site visit', 'date' => '2027-01-12', 'tone' => 'success'],
        ['id' => 'e6', 'title' => 'Shutdown window', 'date' => '2027-01-18', 'end' => '2027-01-21', 'tone' => 'warning'],
        ['id' => 'e7', 'title' => 'Handover', 'date' => '2027-01-28', 'tone' => 'success'],
    ];
    $tasks ??= [
        ['id' => 't1', 'name' => 'Bevels', 'start' => '2027-01-06', 'end' => '2027-01-09', 'tone' => 'success'],
        ['id' => 't2', 'name' => 'Fit-up line 12', 'start' => '2027-01-09', 'end' => '2027-01-13', 'tone' => 'primary'],
        ['id' => 't3', 'name' => 'Weld spools', 'start' => '2027-01-11', 'end' => '2027-01-17', 'tone' => 'primary'],
        ['id' => 't4', 'name' => 'Radiography', 'start' => '2027-01-16', 'end' => '2027-01-18', 'tone' => 'info'],
        ['id' => 't5', 'name' => 'Paint', 'start' => '2027-01-19', 'end' => '2027-01-22', 'tone' => 'warning'],
    ];
    $notices ??= [
        ['id' => 'n1', 'title' => 'Joint J-14 passed', 'text' => 'Inspector signed the sheet', 'at' => '2027-01-12T09:40:00'],
        ['id' => 'n2', 'title' => 'Rod stock is low', 'text' => 'Storekeeper asks to reorder', 'at' => '2027-01-12T08:05:00'],
        ['id' => 'n3', 'title' => 'Drawing revised', 'text' => 'Line 12, revision C', 'at' => '2027-01-11T16:20:00'],
        ['id' => 'n4', 'title' => 'Permit closed', 'text' => 'Hot work in bay 2', 'at' => '2027-01-11T11:00:00', 'read' => true],
        ['id' => 'n5', 'title' => 'New shift plan', 'text' => 'From Monday', 'at' => '2027-01-08T14:30:00', 'read' => true],
    ];
    $talk ??= [
        ['id' => 'm1', 'from' => 'Fitter', 'time' => '09:12', 'text' => 'Spool 3 is tacked. Can someone check the gap?', 'reactions' => [['emoji' => '👍', 'count' => 2]]],
        ['id' => 'm2', 'from' => 'Welder', 'time' => '09:15', 'text' => 'On my way. Root pass right after.', 'reactions' => [['emoji' => '🔧', 'count' => 1]]],
        ['id' => 'm3', 'from' => 'You', 'mine' => true, 'time' => '09:20', 'text' => 'Procedure is updated, see the review tab.', 'reactions' => [['emoji' => '✅', 'count' => 3, 'mine' => true]]],
    ];
    $log ??= "08:02 INFO  shift started, bay 2\n08:14 INFO  preheat on joint J-14\n08:31 WARN  preheat below 100 C, waiting\n08:40 INFO  preheat reached 112 C\n09:05 ERROR gas flow stopped on station 3\n09:09 INFO  gas bottle changed, flow restored\n09:48 OK    root pass accepted";
    $before ??= "process: stick\npreheat_c: 80\ninterpass_max_c: 250\nroot: 2.5 mm rod\nfill: 3.2 mm rod\ncheck: visual";
    $after ??= "process: TIG root, stick fill\npreheat_c: 100\ninterpass_max_c: 250\nroot: 2.4 mm wire\nfill: 3.2 mm rod\ncheck: visual\ncheck: radiography";
    $tones = fn (string $line) => str_contains($line, ' ERROR ') ? 'error' : (str_contains($line, ' WARN ') ? 'warning' : (str_contains($line, ' OK ') ? 'success' : null));
    $unread = count(array_filter($notices, fn ($n) => empty($n['read'])));
    $segments = array_map(fn ($v) => ['label' => $v[0], 'icon' => $v[1]], $views);
@endphp
<x-screen.frame play page="workspace" title="Workspace" :crumbs="['Home' => url('screens/dashboard'), 'Workspace' => null]">
    <div class="pd-page-header">
        <div>
            <h1 class="pd-page-title">Workspace</h1>
            <div class="pd-page-note">The week of the piping team</div>
        </div>
        <div class="pd-actions"><x-pd.theme-switcher icon-only size="sm" paint /></div>
    </div>
    <x-pd.segmented-control name="section" label="Section" value="plan" id="ws-views" :options="$segments" />
    <div class="ws-panel" data-panel="plan">
        <x-pd.card title="Schedule" text="Drag a bar, or use the arrow keys">
            <x-pd.gantt label="Schedule of line 12" :$tasks :$today />
        </x-pd.card>
        <x-pd.card title="Calendar">
            <x-pd.month-calendar :$events month="2027-01" :$today />
        </x-pd.card>
    </div>
    <div class="ws-panel ws-narrow" data-panel="news" hidden>
        <x-pd.notification-list :items="$notices" now="2027-01-12T00:00:00" />
    </div>
    <div class="ws-panel ws-narrow" data-panel="talk" hidden>
        <x-pd.card title="Line 12" text="Fitter, welder and you" class="ws-talk">
            <div id="ws-talk">
                @foreach ($talk as $m)
                    <x-pd.chat-bubble :name="$m['from']" :time="$m['time']" :mine="$m['mine'] ?? false">
                        {{ $m['text'] }}
                        <x-pd.reactions id="r-{{ $m['id'] }}" :reactions="$m['reactions']" label="Reactions to {{ $m['from'] }} at {{ $m['time'] }}" class="ws-react" />
                    </x-pd.chat-bubble>
                @endforeach
            </div>
            <x-pd.chat-composer id="ws-composer" />
            <template id="ws-said">
                <x-pd.chat-bubble name="You" time="Now" mine>
                    <span class="ws-words"></span>
                    <x-pd.reactions id="r-new" :reactions="[]" label="Reactions to You at Now" class="ws-react" />
                </x-pd.chat-bubble>
            </template>
        </x-pd.card>
    </div>
    <div class="ws-panel ws-review" data-panel="review" hidden>
        <x-pd.diff-view label="weld-procedure.yaml" :$before :$after />
        <x-pd.code-block label="bay-2.log" :code="$log" :$tones class="ws-log" />
    </div>
    <x-pd.save-bar state="clean" class="ws-save" id="ws-save" />
    <div class="ws-phone">
        <x-pd.bottom-bar.space />
        <x-pd.bottom-bar label="Sections">
            @foreach ($views as $view => [$label, $picture])
                <x-pd.bottom-bar.item :icon="$picture" :active="$view === 'plan'" :badge="$view === 'news' ? $unread : 0" badge-label="unread" data-view="{{ $view }}">{{ $label }}</x-pd.bottom-bar.item>
            @endforeach
        </x-pd.bottom-bar>
    </div>
</x-screen.frame>
