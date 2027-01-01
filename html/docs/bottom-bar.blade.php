<div style="width: 100%; max-width: 24rem; overflow: hidden; border: 1px solid var(--border); border-radius: var(--r-box); background: var(--background)">
  <p style="margin: 0; padding: 1rem; color: var(--muted-foreground)">On a page it stays at the foot of the phone.</p>
  <x-pd.bottom-bar label="Demo places" :fixed="false">
    <x-pd.bottom-bar.item icon="home" href="#home" active>Home</x-pd.bottom-bar.item>
    <x-pd.bottom-bar.item icon="list" href="#tasks">Tasks</x-pd.bottom-bar.item>
    <x-pd.bottom-bar.item icon="inbox" href="#inbox" :badge="3">Inbox</x-pd.bottom-bar.item>
    <x-pd.bottom-bar.item icon="settings" href="#settings">Settings</x-pd.bottom-bar.item>
  </x-pd.bottom-bar>
</div>
