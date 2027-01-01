<div style="display: grid; gap: 0.75rem; max-width: 24rem">
  <x-pd.input-group name="q" type="search" aria-label="Search" placeholder="Search orders">
    <x-slot:before><x-pd.icon name="search" /></x-slot:before>
  </x-pd.input-group>
  <x-pd.input-group name="load" value="12.4" inputmode="decimal" aria-label="Weight">
    <x-slot:after>tons</x-slot:after>
  </x-pd.input-group>
  <x-pd.input-group name="link" value="example.com/o/1042" readonly aria-label="Address of the order">
    <x-slot:button><x-pd.icon-button label="Copy" icon="copy" size="icon-sm" /></x-slot:button>
  </x-pd.input-group>
</div>
