<x-pd.button variant="outline" commandfor="palette" command="show-modal">
  Open the palette
  <x-pd.kbd.group><x-pd.kbd>Ctrl</x-pd.kbd><x-pd.kbd>K</x-pd.kbd></x-pd.kbd.group>
</x-pd.button>
<x-pd.command id="palette">
  <x-pd.command.group id="palette-pages" label="Pages">
    <x-pd.command.item icon="truck" href="#orders">Orders</x-pd.command.item>
    <x-pd.command.item icon="box" words="stock goods" href="#products">Products</x-pd.command.item>
  </x-pd.command.group>
  <x-pd.command.group id="palette-actions" label="Actions">
    <x-pd.command.item icon="plus" keys="N" value="new-order">New order</x-pd.command.item>
    <x-pd.command.item icon="file-invoice" words="price offer" value="new-quotation">New quotation</x-pd.command.item>
  </x-pd.command.group>
</x-pd.command>
