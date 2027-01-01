{{-- Settings: profile, notices, look, places and team, each under a tab. Nothing is sent: a press says "Saved". --}}
@php
    $notices = [
        'late' => ['An order is late', 'At once'],
        'asked' => ['A customer asks for a price', 'At once'],
        'stock' => ['Something is below its least stock', 'Once a day'],
        'week' => ['Numbers of the week', 'Monday at 8:00'],
    ];
    // Invented people and places. Hand the view your own.
    $team ??= [
        ['Mira Gasket', 'mira@example.com', 'owner'],
        ['Rudi Elbow', 'rudi@example.com', 'stock'],
        ['Tom Valve', 'tom@example.com', 'sales'],
        ['Ada Flange', 'ada@example.com', 'sales'],
    ];
    $roles = ['owner' => 'Owner', 'sales' => 'Sales', 'stock' => 'Warehouse', 'look' => 'Only looks'];
    $places ??= [
        ['id' => 'w1', 'label' => 'Warehouse 1', 'note' => '1,240 t', 'children' => [
            ['id' => 'w1a', 'label' => 'Rack A, pipe to 4 in', 'note' => '310 t'],
            ['id' => 'w1b', 'label' => 'Rack B, pipe over 4 in', 'note' => '560 t'],
            ['id' => 'w1c', 'label' => 'Rack C, fittings', 'note' => '370 t'],
        ]],
        ['id' => 'w2', 'label' => 'Warehouse 2', 'note' => '610 t', 'children' => [
            ['id' => 'w2a', 'label' => 'Valves', 'note' => '180 t'],
            ['id' => 'w2b', 'label' => 'Gaskets and bolts', 'note' => '430 t'],
        ]],
        ['id' => 'yard', 'label' => 'Yard', 'note' => '890 t', 'children' => [
            ['id' => 'yp', 'label' => 'Plate', 'note' => '520 t'],
            ['id' => 'yb', 'label' => 'Beam', 'note' => '370 t'],
        ]],
    ];
    $homeParts = ['numbers' => 'Numbers of the day', 'due' => 'Orders that are due', 'today' => 'What happened today', 'rack' => 'Room in the warehouse'];
    $tab = fn (string $icon, string $name) => new Illuminate\Support\HtmlString('<span class="pd-icon" data-icon="'.e($icon).'" aria-hidden="true"></span>'.e($name));
@endphp
<x-screen.frame play page="settings" title="Settings" :crumbs="['Home' => url('screens/dashboard'), 'Settings' => null]">
    {{-- The frame has no "play", so the files of the moving parts and list rows come from here. --}}
    <div class="pd-page-header">
        <div><h1 class="pd-page-title">Settings</h1></div>
    </div>
    <x-pd.tabs id="st" label="Settings" data-c="tabs" :tabs="[
        'me' => $tab('user', 'Profile'),
        'news' => $tab('bell', 'Notices'),
        'look' => $tab('palette', 'Look'),
        'places' => $tab('building-warehouse', 'Places'),
        'team' => $tab('users', 'Team'),
    ]">
        <x-pd.tabs.panel name="me">
            <div class="st-panel">
                <x-pd.card>
                    <form class="pd-form" method="post" id="st-profile">
                        @csrf
                        <div class="st-picture">
                            <x-pd.avatar name="Mira Gasket" size="xl" />
                            <div class="st-picture-words">
                                <x-pd.button variant="outline" size="sm" icon="photo">Change picture</x-pd.button>
                                <p class="sc-muted st-small">PNG or JPEG, up to 2 MB</p>
                            </div>
                        </div>
                        <div class="st-fields">
                            <x-pd.input name="name" label="Name" value="Mira Gasket" wrong="Your colleagues need a name" required autocomplete="name" />
                            <x-pd.input name="mail" label="Mail" value="mira@example.com" help="Only an owner can change it" type="email" readonly />
                            <x-pd.input-group name="phone" label="Phone" optional type="tel" autocomplete="tel-national" placeholder="555 0100">
                                <x-slot:before>+00</x-slot:before>
                            </x-pd.input-group>
                            <x-pd.select name="language" label="Language" value="en" :options="['en' => 'English', 'id' => 'Bahasa Indonesia']" />
                        </div>
                        <div class="st-end-row"><x-pd.button type="submit">Save profile</x-pd.button></div>
                    </form>
                </x-pd.card>
                <x-pd.card title="Leave the company" text="Your orders stay with the team." flush>
                    <x-slot:actions><x-pd.button variant="destructive" commandfor="st-leave" command="show-modal">Leave</x-pd.button></x-slot:actions>
                </x-pd.card>
            </div>
        </x-pd.tabs.panel>
        <x-pd.tabs.panel name="news">
            <div class="st-panel st-news">
                <x-pd.card title="Tell me when">
                    <x-slot:actions><x-pd.checkbox id="all" all="notice[]" label="All of them" /></x-slot:actions>
                    <div class="pd-items" role="group" aria-label="Tell me when">
                        @foreach ($notices as $id => [$label, $help])
                            <x-pd.checkbox name="notice[]" :value="$id" :$label :$help :checked="$id !== 'stock'" />
                        @endforeach
                    </div>
                    <x-pd.separator label="How" />
                    <fieldset class="pd-field st-how">
                        <legend class="pd-sr-only">How</legend>
                        <div class="pd-items">
                            <x-pd.switch name="mail" label="Mail" checked />
                            <x-pd.switch name="computer" label="On this computer" checked />
                            <x-pd.switch name="phone" label="On my phone" />
                        </div>
                    </fieldset>
                    <x-pd.slider label="Only between these hours" name="hours" :value="[8, 17]" :max="24" :thumb-labels="['From', 'To']" />
                    <div class="st-line">
                        <label class="pd-label" for="st-at">Numbers of the day at</label>
                        <x-pd.time-field name="at" value="17:00" id="st-at" class="st-at" />
                    </div>
                </x-pd.card>
            </div>
        </x-pd.tabs.panel>
        <x-pd.tabs.panel name="look">
            <div class="st-panel st-look">
                <x-pd.card>
                    <div class="st-line">
                        <span class="st-strong">Light or dark</span>
                        <x-pd.segmented-control name="mode" label="Light or dark" value="light" :options="['light' => ['label' => 'Light', 'icon' => 'sun'], 'dark' => ['label' => 'Dark', 'icon' => 'moon']]" />
                    </div>
                    <x-pd.fieldset legend="First page" name="start" cards>
                        <x-pd.choice name="start" value="dashboard" title="Home" checked>Numbers and what is due</x-pd.choice>
                        <x-pd.choice name="start" value="orders" title="Orders">Straight to the list</x-pd.choice>
                        <x-pd.choice name="start" value="last" title="Where I was">The page I left</x-pd.choice>
                    </x-pd.fieldset>
                    <fieldset class="pd-field">
                        <legend class="pd-legend"><span>Order of the home page</span></legend>
                        <x-pd.sortable-list label="Order of the home page">
                            @foreach ($homeParts as $id => $title)
                                <x-pd.sortable-list.item :$id :label="$title" />
                            @endforeach
                        </x-pd.sortable-list>
                    </fieldset>
                </x-pd.card>
            </div>
        </x-pd.tabs.panel>
        <x-pd.tabs.panel name="places">
            <div class="st-places">
                <x-pd.card title="Places" flush>
                    <x-pd.scroll-area label="Places" class="st-scroll">
                        <x-pd.tree label="Places" selected="w1b" :open="['w1']" :nodes="$places" id="st-tree" />
                    </x-pd.scroll-area>
                </x-pd.card>
                <x-pd.card title="Rack B, pipe over 4 in" text="560 t" class="st-place">
                    <div class="sc-col st-place-body">
                        <x-pd.input name="place" label="Name" value="Rack B, pipe over 4 in" id="st-place-name" />
                        <div class="pd-field">
                            <span class="pd-label">Who may change the stock</span>
                            <x-pd.avatars :names="array_column($team, 0)" max="3" />
                        </div>
                        <x-pd.checkbox name="count" label="Count it at the end of the year" checked />
                        <x-pd.button class="st-own" id="st-save-place">Save place</x-pd.button>
                    </div>
                </x-pd.card>
            </div>
        </x-pd.tabs.panel>
        <x-pd.tabs.panel name="team">
            <div class="st-panel">
                <x-pd.alert title="One invitation is open">Sari Weldneck has not answered since Monday.</x-pd.alert>
                <x-pd.card title="People" class="st-people" flush>
                    <x-slot:actions><x-pd.button size="sm">Invite</x-pd.button></x-slot:actions>
                    <x-pd.list>
                        @foreach ($team as [$name, $mail, $role])
                            <x-pd.list-row :title="$name" :text="$role === 'owner' ? $mail.', you' : $mail">
                                <x-slot:leading><x-pd.avatar :$name :status="$role === 'stock' ? 'away' : 'online'" /></x-slot:leading>
                                <x-slot:trailing><x-pd.select size="sm" class="st-role" :value="$role" :options="$roles" :disabled="$role === 'owner'" aria-label="Role of {{ $name }}" /></x-slot:trailing>
                            </x-pd.list-row>
                        @endforeach
                    </x-pd.list>
                    <x-slot:footer>4 of 10 places are taken</x-slot:footer>
                </x-pd.card>
            </div>
        </x-pd.tabs.panel>
    </x-pd.tabs>
    <x-pd.alert-dialog id="st-leave" title="Leave Example Pipe Co.?" action="Leave the company" danger>You lose the way in at once. Only an owner can ask you back.</x-pd.alert-dialog>
</x-screen.frame>
