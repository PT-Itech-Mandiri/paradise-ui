<x-pd.menubar label="Document">
  <x-pd.menubar.menu id="bar-file" label="File">
    <x-pd.menu.item keys="Ctrl N">New</x-pd.menu.item>
    <x-pd.menu.item keys="Ctrl S">Save</x-pd.menu.item>
    <x-pd.menu.line />
    <x-pd.menu.item keys="Ctrl P">Print</x-pd.menu.item>
  </x-pd.menubar.menu>
  <x-pd.menubar.menu id="bar-view" label="View">
    <div role="group" aria-label="Size">
      <x-pd.menu.item role="menuitemradio" aria-checked="false" value="50">Half</x-pd.menu.item>
      <x-pd.menu.item role="menuitemradio" aria-checked="true" value="100">As printed</x-pd.menu.item>
    </div>
  </x-pd.menubar.menu>
  <x-pd.menubar.menu id="bar-help" label="Help">
    <x-pd.menu.item>Keys</x-pd.menu.item>
  </x-pd.menubar.menu>
</x-pd.menubar>
