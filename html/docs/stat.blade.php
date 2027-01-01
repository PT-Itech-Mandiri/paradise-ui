<div style="display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))">
  <x-pd.stat label="Sold in December" value="1,084" unit="t" :change="8" note="on November">
    <x-pd.sparkline label="Rising since September" :values="[771, 831, 789, 899, 938, 1084]" />
  </x-pd.stat>
  <x-pd.stat label="Late orders" value="6" :change="20" :good="false" note="on last week" />
</div>
