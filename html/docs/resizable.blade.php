<div style="height: 14rem; max-width: 36rem; overflow: hidden; border: 1px solid var(--edge); border-radius: var(--r-field); background: var(--card)">
  <x-pd.resizable>
    <x-pd.resizable.panel :size="35" :min="20"><div style="padding:1rem">Orders</div></x-pd.resizable.panel>
    <x-pd.resizable.handle />
    <x-pd.resizable.panel :size="65" :min="30"><div style="padding:1rem">The order that is open</div></x-pd.resizable.panel>
  </x-pd.resizable>
</div>
