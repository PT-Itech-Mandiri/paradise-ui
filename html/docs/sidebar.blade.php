{{-- With route('orders') as the address, an item marks itself and current is not needed. --}}
<x-pd.shell>
  <x-slot:sidebar>
    <x-pd.sidebar>
      <x-slot:header><b>My company</b></x-slot:header>
      <x-pd.sidebar.group label="Work">
        <x-pd.sidebar.item href="#orders" icon="package" badge="2" current>Orders</x-pd.sidebar.item>
        <x-pd.sidebar.item href="#customers" icon="users" :current="false">Customers</x-pd.sidebar.item>
      </x-pd.sidebar.group>
      <x-pd.sidebar.group label="Office">
        <x-pd.sidebar.item href="#settings" icon="settings" :current="false">Settings</x-pd.sidebar.item>
      </x-pd.sidebar.group>
    </x-pd.sidebar>
  </x-slot:sidebar>
  <x-pd.top-bar><x-pd.sidebar.button /><b>Orders</b></x-pd.top-bar>
  <main style="padding: 1.5rem">The page</main>
</x-pd.shell>
