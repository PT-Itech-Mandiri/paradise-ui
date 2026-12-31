<div style="display:grid;gap:16px;max-width:560px">
    <p>Drawn <b id="count">{{ $count }}</b> times</p>
    <div class="pd-actions">
        <x-pd.button wire:click="more">Count</x-pd.button>
        <x-pd.menu id="live-menu" label="Do" align="start">
            <x-pd.menu.item wire:click="more">Count from the menu</x-pd.menu.item>
        </x-pd.menu>
        <x-pd.button commandfor="live-dialog" command="show-modal">Add</x-pd.button>
    </div>
    <x-pd.tabs id="live" label="Lists" :tabs="['a' => 'First', 'b' => 'Second']">
        <x-pd.tabs.panel name="a">Panel one, {{ $count }}</x-pd.tabs.panel>
        <x-pd.tabs.panel name="b">Panel two, {{ $count }}</x-pd.tabs.panel>
    </x-pd.tabs>
    <ul>@foreach ($saved as $s)<li>{{ $s }}</li>@endforeach</ul>
    <x-pd.dialog id="live-dialog" title="Add one" form wire:submit="save">
        <x-pd.input wire:model="company" label="Company" />
        <x-pd.select wire:model="terms" label="Payment" placeholder="Choose one" :options="['30' => '30 days', '45' => '45 days']" />
        <x-pd.button variant="ghost" wire:click="more">Count here</x-pd.button>
        <x-slot:footer><x-pd.button type="submit">Save</x-pd.button></x-slot:footer>
    </x-pd.dialog>
</div>
