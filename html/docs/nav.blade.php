<x-pd.nav>
  <x-pd.nav.item href="#home" current>Home</x-pd.nav.item>
  <x-pd.nav.panel label="Goods">
    <x-pd.nav.card href="#pipe" title="Pipe" icon="package">Seamless and welded, from 2 to 24 in</x-pd.nav.card>
    <x-pd.nav.card href="#fittings" title="Fittings" icon="settings">Elbows, tees and flanges</x-pd.nav.card>
  </x-pd.nav.panel>
  <x-pd.nav.panel label="Help">
    <x-pd.nav.card href="#write" title="Write to us" icon="mail">An answer within one working day</x-pd.nav.card>
  </x-pd.nav.panel>
  <x-pd.nav.item href="#prices" :current="false">Prices</x-pd.nav.item>
</x-pd.nav>
